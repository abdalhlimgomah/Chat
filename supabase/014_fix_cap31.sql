-- إصلاح: سقف 31 وتوقيت الانفجار (005) ثم إيقاف اللعبة (011) بنفس الترتيب. شغّل الملف كله مرة واحدة.
-- =====================================================================
-- 005: exact crash timing + hard ceiling x31 + player ids.  Run ONCE in Supabase -> SQL Editor (safe to re-run).
--
-- 1) The multiplier can never go above 31.00: the crash point is capped at 31 when a round is created, the config
--    row is capped by a CHECK, and any round that is already waiting/flying with a higher secret is lowered to 31.
-- 2) Exact timing: the round engine, bets, cash-outs and pg_state() use clock_timestamp() (real time, millisecond
--    precision) instead of now() (frozen at the start of the transaction). pg_state() stamps every answer with the
--    server clock; the page only ever learns "the round is still alive as of that instant", never the crash point.
-- 3) Players: public.pg_bets_public now holds the FULL id (username) of the player. It is NOT readable from the browser
--    (revoked from anon/authenticated) - you see it in the dashboard. The page gets the live list from
--    pg_live_bets(), which masks the ids of OTHER players on the server (*******76), so the browser never receives
--    anybody's login id. The player's own full id comes from their own profile row.
-- =====================================================================

-- 1) ceiling 31 --------------------------------------------------------------------------------------
update public.pg_config set max_crash = 31 where id = 1 and max_crash > 31;
alter table public.pg_config alter column max_crash set default 31;
alter table public.pg_config drop constraint if exists pg_config_max_crash_cap;
alter table public.pg_config add  constraint pg_config_max_crash_cap check (max_crash >= 1 and max_crash <= 31);
update public.pg_round_secrets s set crash_point = 31
  from public.pg_rounds r where r.id = s.round_id and r.status <> 'crashed' and s.crash_point > 31;

-- 2) exact clock -------------------------------------------------------------------------------------
create or replace function public.pg_new_round() returns bigint
language plpgsql security definer set search_path = public, extensions, pg_catalog as $$
declare
  c public.pg_config; v_seed text; v_hash text; v_r numeric; v_crash numeric; v_id bigint; v_start timestamptz;
begin
  select * into c from public.pg_config where id = 1;
  v_seed  := encode(gen_random_bytes(16), 'hex');
  v_hash  := encode(digest(v_seed, 'sha256'), 'hex');
  -- r in [0,1) derived from the seed: anyone can recompute it after the round
  v_r     := (('x' || substr(encode(digest(v_seed || ':crash', 'sha256'), 'hex'), 1, 13))::bit(52)::bigint)::numeric
             / 4503599627370496;
  v_crash := least(31::numeric, c.max_crash, greatest(1.00, floor(100 * (1 - c.house_edge) / (1 - v_r)) / 100));   -- hard ceiling 31.00
  v_start := clock_timestamp() + make_interval(secs => (c.wait_seconds + c.preflight_seconds)::double precision);

  insert into pg_rounds (status, seed_hash, started_at) values ('waiting', v_hash, v_start) returning id into v_id;
  insert into pg_round_secrets (round_id, crash_point, seed) values (v_id, v_crash, v_seed);
  return v_id;
end $$;

create or replace function public.pg_advance() returns void
language plpgsql security definer set search_path = public, extensions, pg_catalog as $$
declare
  c public.pg_config; r pg_rounds; sec pg_round_secrets; t_crash timestamptz;
begin
  if not pg_try_advisory_xact_lock(884201) then return; end if;   -- one tick at a time
  select * into c from public.pg_config where id = 1;
  select * into r from pg_rounds order by id desc limit 1;

  if not found then
    perform pg_new_round();
    return;
  end if;

  if r.status <> 'crashed' then
    select * into sec from pg_round_secrets where round_id = r.id;
    t_crash := r.started_at + make_interval(secs => pg_time_for(sec.crash_point)::double precision);

    if clock_timestamp() >= t_crash then
      update pg_rounds
         set status = 'crashed', crashed_at = t_crash, crash_point = sec.crash_point, seed = sec.seed
       where id = r.id;

      -- auto cash-out wins only if the crash is ABOVE the chosen multiplier
      with a as (
        update pg_bets
           set status = 'cashed', cashout_mult = auto_cashout, win = round(amount * auto_cashout, 2), credited = true
         where round_id = r.id and status = 'placed'
           and auto_cashout is not null and auto_cashout < sec.crash_point
        returning user_id, win
      )
      update pg_profiles p set balance = p.balance + s.w
        from (select user_id, sum(win) as w from a group by user_id) s
       where p.id = s.user_id;

      update pg_bets set status = 'lost' where round_id = r.id and status = 'placed';

    elsif r.status = 'waiting' and clock_timestamp() >= r.started_at then
      update pg_rounds set status = 'flying' where id = r.id;
    end if;

  elsif clock_timestamp() >= r.crashed_at + make_interval(secs => c.crash_hold_seconds::double precision) then
    perform pg_new_round();
  end if;
end $$;

create or replace function public.pg_place_bet(p_panel int, p_amount numeric, p_auto numeric default null) returns json
language plpgsql security definer set search_path = public, pg_catalog as $$
declare uid uuid := auth.uid(); c public.pg_config; r pg_rounds; bal numeric; b pg_bets;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into c from public.pg_config where id = 1;
  if p_amount is null or p_amount < c.min_bet or p_amount > c.max_bet then raise exception 'BAD_AMOUNT'; end if;
  if p_auto is not null and p_auto < 1.01 then raise exception 'BAD_AUTO'; end if;

  select * into r from pg_rounds order by id desc limit 1;
  if r.id is null or r.status <> 'waiting' or clock_timestamp() >= r.started_at then raise exception 'ROUND_STARTED'; end if;

  update pg_profiles set balance = balance - round(p_amount, 2) where id = uid and balance >= round(p_amount, 2)
  returning balance into bal;
  if not found then raise exception 'INSUFFICIENT_FUNDS'; end if;

  insert into pg_bets (round_id, user_id, panel, amount, auto_cashout)
  values (r.id, uid, p_panel, round(p_amount, 2), round(p_auto, 2))
  returning * into b;

  return json_build_object('bet_id', b.id, 'round_id', r.id, 'balance', bal);
end $$;

create or replace function public.pg_cancel_bet(p_bet bigint) returns json
language plpgsql security definer set search_path = public, pg_catalog as $$
declare uid uuid := auth.uid(); b pg_bets; r pg_rounds; bal numeric;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into b from pg_bets where id = p_bet and user_id = uid for update;
  if not found or b.status <> 'placed' then raise exception 'NOT_FOUND'; end if;
  select * into r from pg_rounds where id = b.round_id;
  if r.status <> 'waiting' or clock_timestamp() >= r.started_at then raise exception 'ROUND_STARTED'; end if;

  update pg_bets set status = 'cancelled' where id = b.id;
  update pg_profiles set balance = balance + b.amount where id = uid returning balance into bal;
  return json_build_object('balance', bal);
end $$;

create or replace function public.pg_cash_out(p_bet bigint) returns json
language plpgsql security definer set search_path = public, pg_catalog as $$
declare
  uid uuid := auth.uid(); b pg_bets; r pg_rounds; sec pg_round_secrets; m numeric; w numeric; bal numeric;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into b from pg_bets where id = p_bet and user_id = uid for update;
  if not found then raise exception 'NOT_FOUND'; end if;

  -- already settled (by the tick, or earlier click): just report it
  if b.status <> 'placed' then
    select balance into bal from pg_profiles where id = uid;
    return json_build_object('status', b.status, 'mult', b.cashout_mult, 'win', b.win, 'balance', bal);
  end if;

  select * into r   from pg_rounds        where id = b.round_id;
  select * into sec from pg_round_secrets where round_id = b.round_id;
  if clock_timestamp() < r.started_at then raise exception 'ROUND_NOT_STARTED'; end if;

  m := floor(100 * pg_mult_at(extract(epoch from (clock_timestamp() - r.started_at))::numeric)) / 100;

  if r.status = 'crashed' or m >= sec.crash_point then          -- too late
    update pg_bets set status = 'lost' where id = b.id;
    select balance into bal from pg_profiles where id = uid;
    return json_build_object('status', 'lost', 'mult', 0, 'win', 0, 'balance', bal);
  end if;

  w := round(b.amount * m, 2);
  update pg_bets set status = 'cashed', cashout_mult = m, win = w, credited = true where id = b.id;
  update pg_profiles set balance = balance + w where id = uid returning balance into bal;
  return json_build_object('status', 'cashed', 'mult', m, 'win', w, 'balance', bal);
end $$;

create or replace function public.pg_state() returns json
language plpgsql volatile security definer set search_path = public, pg_catalog as $$
declare r public.pg_rounds; v_now timestamptz; sec public.pg_round_secrets; v_tc timestamptz;
begin
  v_now := clock_timestamp();          -- stamped BEFORE the advance: 'alive as of v_now' is then always true
  begin
    perform public.pg_advance();          -- advances the round itself (no dependency on pg_cron); advisory lock = safe
  exception when others then
    null;
  end;
  select * into r from public.pg_rounds order by id desc limit 1;
  -- if another tick holds the lock and has not committed the crash yet, the answer must still be right:
  -- decide from the clock (crash instant = takeoff + time_for(crash point)); the secret is only used once that instant has passed
  if r.id is not null and r.status <> 'crashed' then
    select * into sec from public.pg_round_secrets where round_id = r.id;
    if found then
      v_tc := r.started_at + make_interval(secs => public.pg_time_for(sec.crash_point)::double precision);
      if v_now >= v_tc then
        r.status := 'crashed'; r.crashed_at := v_tc; r.crash_point := sec.crash_point; r.seed := sec.seed;
      end if;
    end if;
  end if;
  return json_build_object(
    'now',    v_now,
    'round',  case when r.id is null then null else json_build_object(
                'id', r.id, 'status', r.status, 'seed_hash', r.seed_hash, 'started_at', r.started_at,
                'crashed_at', r.crashed_at, 'crash_point', r.crash_point, 'seed', r.seed) end,
    'config', (select row_to_json(c) from public.pg_config c where c.id = 1),
    'recent', coalesce((select json_agg(x) from (
                select id, crash_point from public.pg_rounds where status = 'crashed' order by id desc limit 30) x), '[]'::json)
  );
end $$;

grant execute on function public.pg_state()                          to anon, authenticated;
grant execute on function public.pg_place_bet(int, numeric, numeric) to authenticated;
grant execute on function public.pg_cancel_bet(bigint)               to authenticated;
grant execute on function public.pg_cash_out(bigint)                 to authenticated;
revoke all on function public.pg_new_round() from public, anon, authenticated;
revoke all on function public.pg_advance()   from public, anon, authenticated;

-- 3) player ids -------------------------------------------------------------------------------------
create or replace view public.pg_bets_public as
  select b.id, b.round_id,
         p.username as name,                    -- FULL id, exactly as the player registered it
         b.amount, b.status, b.cashout_mult, b.win
  from public.pg_bets b join public.pg_profiles p on p.id = b.user_id
  where b.status <> 'cancelled';
revoke all on public.pg_bets_public from public, anon, authenticated;   -- dashboard / service role only

create or replace function public.pg_live_bets(p_round bigint)
returns table (id bigint, name text, amount numeric, status text, cashout_mult numeric, win numeric)
language sql stable security definer set search_path = public, pg_catalog as $$
  select b.id, '*******' || right(p.username, 2), b.amount, b.status, b.cashout_mult, b.win
  from public.pg_bets b join public.pg_profiles p on p.id = b.user_id
  where b.round_id = p_round and b.status <> 'cancelled'
  order by b.amount desc
  limit 40
$$;
grant execute on function public.pg_live_bets(bigint) to anon, authenticated;

-- check: the id stored in the profile must equal the one typed at sign-up (this must return 0 rows)
-- select p.username, u.raw_user_meta_data ->> 'username' as typed_id from public.pg_profiles p join auth.users u on u.id = p.id
--  where p.username is distinct from u.raw_user_meta_data ->> 'username';


-- إيقاف وتشغيل اللعبة من السيرفر. شغّله بعد كل ملفات اللعبة (001..010) وملفات اللوحة (007 و010_roles).
-- الإيقاف يتم بعد انتهاء الجولة الحالية (الرهانات المفتوحة تكمل عادي). التشغيل يبدأ جولة جديدة تلقائيًا.

alter table public.pg_config add column if not exists paused boolean not null default false;
alter table public.pg_config add column if not exists paused_at timestamptz;

alter table public.pg_admin_activity drop constraint if exists pg_admin_activity_action_check;
alter table public.pg_admin_activity add constraint pg_admin_activity_action_check
  check (action in ('dashboard_opened','rounds_exported','deposit_approved','deposit_rejected','withdrawal_approved','withdrawal_rejected','game_paused','game_resumed'));

-- نفس pg_advance الموجودة في 005 مع شرط الإيقاف فقط (لا تبدأ جولة جديدة وهي متوقفة)
create or replace function public.pg_advance() returns void
language plpgsql security definer set search_path = public, extensions, pg_catalog as $$
declare
  c public.pg_config; r pg_rounds; sec pg_round_secrets; t_crash timestamptz;
begin
  if not pg_try_advisory_xact_lock(884201) then return; end if;
  select * into c from public.pg_config where id = 1;
  select * into r from pg_rounds order by id desc limit 1;

  if not found then
    if not c.paused then perform pg_new_round(); end if;
    return;
  end if;

  if r.status <> 'crashed' then
    select * into sec from pg_round_secrets where round_id = r.id;
    t_crash := r.started_at + make_interval(secs => pg_time_for(sec.crash_point)::double precision);

    if clock_timestamp() >= t_crash then
      update pg_rounds
         set status = 'crashed', crashed_at = t_crash, crash_point = sec.crash_point, seed = sec.seed
       where id = r.id;

      with a as (
        update pg_bets
           set status = 'cashed', cashout_mult = auto_cashout, win = round(amount * auto_cashout, 2), credited = true
         where round_id = r.id and status = 'placed'
           and auto_cashout is not null and auto_cashout < sec.crash_point
        returning user_id, win
      )
      update pg_profiles p set balance = p.balance + s.w
        from (select user_id, sum(win) as w from a group by user_id) s
       where p.id = s.user_id;

      update pg_bets set status = 'lost' where round_id = r.id and status = 'placed';

    elsif r.status = 'waiting' and clock_timestamp() >= r.started_at then
      update pg_rounds set status = 'flying' where id = r.id;
    end if;

  elsif not c.paused and clock_timestamp() >= r.crashed_at + make_interval(secs => c.crash_hold_seconds::double precision) then
    perform pg_new_round();
  end if;
end $$;

create or replace function public.pg_admin_game_status() returns json
language plpgsql stable security definer set search_path = public, pg_catalog as $$
declare c public.pg_config; v_id bigint; v_st text;
begin
  if auth.uid() is null or not public.pg_is_admin() then raise exception 'ADMIN_ONLY'; end if;
  select * into c from public.pg_config where id = 1;
  select id, status into v_id, v_st from public.pg_rounds order by id desc limit 1;
  return json_build_object('paused', c.paused, 'paused_at', c.paused_at, 'round_id', v_id, 'round_status', v_st);
end $$;

create or replace function public.pg_admin_set_paused(p_paused boolean) returns void
language plpgsql security definer set search_path = public, pg_catalog as $$
begin
  if public.pg_admin_role() is distinct from 'owner' then raise exception 'FORBIDDEN'; end if;
  update public.pg_config set paused = p_paused, paused_at = case when p_paused then now() else null end where id = 1;
  insert into public.pg_admin_activity(admin_id, action) values (auth.uid(), case when p_paused then 'game_paused' else 'game_resumed' end);
end $$;

revoke all on function public.pg_admin_game_status(), public.pg_admin_set_paused(boolean) from public, anon;
grant execute on function public.pg_admin_game_status(), public.pg_admin_set_paused(boolean) to authenticated;


select max_crash from public.pg_config where id = 1;  -- لازم تطلع 31
