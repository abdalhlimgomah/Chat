-- =====================================================================
-- 002: FIX + make the game run without pg_cron.  Run ONCE in Supabase -> SQL Editor. Safe to re-run.
--
-- Root cause of the frozen plane: "pg_config" is also a built-in PostgreSQL view (pg_catalog.pg_config).
-- Inside the functions the unqualified name picked the system view, which has no "id" column, so
-- pg_advance() / pg_state() failed on every call ("column id does not exist") and no round was ever created.
-- This file re-creates the functions with public.pg_config, and makes pg_state() advance the round itself.
-- =====================================================================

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
  v_crash := least(c.max_crash, greatest(1.00, floor(100 * (1 - c.house_edge) / (1 - v_r)) / 100));
  v_start := now() + make_interval(secs => (c.wait_seconds + c.preflight_seconds)::double precision);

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

    if now() >= t_crash then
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

    elsif r.status = 'waiting' and now() >= r.started_at then
      update pg_rounds set status = 'flying' where id = r.id;
    end if;

  elsif now() >= r.crashed_at + make_interval(secs => c.crash_hold_seconds::double precision) then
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
  if r.id is null or r.status <> 'waiting' or now() >= r.started_at then raise exception 'ROUND_STARTED'; end if;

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
  if r.status <> 'waiting' or now() >= r.started_at then raise exception 'ROUND_STARTED'; end if;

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
  if now() < r.started_at then raise exception 'ROUND_NOT_STARTED'; end if;

  m := floor(100 * pg_mult_at(extract(epoch from (now() - r.started_at))::numeric)) / 100;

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

create or replace function public.pg_top_up() returns json
language plpgsql security definer set search_path = public, pg_catalog as $$
declare uid uuid := auth.uid(); c public.pg_config; p pg_profiles; bal numeric;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into c from public.pg_config where id = 1;
  select * into p from pg_profiles where id = uid for update;
  if p.last_topup is not null and now() < p.last_topup + make_interval(secs => c.topup_cooldown_secs::double precision) then
    raise exception 'COOLDOWN';
  end if;
  update pg_profiles set balance = balance + c.topup_amount, last_topup = now() where id = uid returning balance into bal;
  return json_build_object('balance', bal);
end $$;

create or replace function public.pg_state() returns json
language plpgsql volatile security definer set search_path = public, pg_catalog as $$
declare r public.pg_rounds;
begin
  begin
    perform public.pg_advance();          -- advances the round itself (no dependency on pg_cron); advisory lock = safe
  exception when others then
    null;
  end;
  select * into r from public.pg_rounds order by id desc limit 1;
  return json_build_object(
    'now',    now(),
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
grant execute on function public.pg_top_up()                         to authenticated;

-- create the first round now, then show it
select public.pg_advance();
select id, status, started_at from public.pg_rounds order by id desc limit 3;
