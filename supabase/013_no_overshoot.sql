-- الطيارة متعديش نتيجة السيرفر: وقت التأكيد بيتاخد قبل فحص الانفجار. آمن تشغّله أكتر من مرة.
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
grant execute on function public.pg_state() to anon, authenticated;
