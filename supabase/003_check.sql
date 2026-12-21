-- Diagnostics: run each block in the SQL Editor and look at the result.

-- 0) the config table must have an "id" column (if this returns nothing, public.pg_config is missing/wrong)
select column_name from information_schema.columns where table_schema = 'public' and table_name = 'pg_config' order by ordinal_position;

-- 1) are the extensions there?
select extname from pg_extension where extname in ('pg_cron', 'pgcrypto');

-- 2) is the cron job registered and running? (empty = pg_cron is not working; 002_lazy_tick.sql covers that)
select jobid, schedule, command, active from cron.job;
select status, return_message, start_time from cron.job_run_details order by start_time desc limit 5;

-- 3) do rounds exist and move?  (run it twice, 10 seconds apart: the newest row must change)
select id, status, started_at, crashed_at, crash_point from public.pg_rounds order by id desc limit 5;

-- 4) what the page receives
select public.pg_state();

-- 5) accounts: who signed up and what balance they have
select id, email, created_at, email_confirmed_at from auth.users order by created_at desc limit 5;
select username, balance, created_at from public.pg_profiles order by created_at desc limit 5;
