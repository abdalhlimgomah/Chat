-- إصلاح الجولة المعلقة بعد مسح سرها. آمن تشغّله أكتر من مرة. (بعد 014)
alter table public.pg_config add column if not exists paused boolean not null default false;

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
    if not found then
      -- سر الجولة اتمسح: رجّع فلوس الرهانات المفتوحة واقفل الجولة
      with a as (
        update pg_bets set status = 'cancelled' where round_id = r.id and status = 'placed'
        returning user_id, amount
      )
      update pg_profiles p set balance = p.balance + s.w
        from (select user_id, sum(amount) as w from a group by user_id) s
       where p.id = s.user_id;
      update pg_rounds set status = 'crashed', crashed_at = clock_timestamp(), crash_point = 1.00 where id = r.id;
      return;
    end if;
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

select public.pg_advance();
select id, status, crash_point from public.pg_rounds order by id desc limit 3;
