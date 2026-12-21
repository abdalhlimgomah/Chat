-- 006: real e-mail accounts (activation link + "forgot password").
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- Lets the login box accept an e-mail, a player ID or a username:
-- the page asks this function which e-mail belongs to the ID / username,
-- then signs in with that e-mail. Old accounts (<id>@players.pgame.app) keep working.
create or replace function public.pg_login_email(p_ident text) returns text
language plpgsql stable security definer set search_path = public, auth, pg_catalog as $$
declare v text := lower(btrim(coalesce(p_ident, ''))); r text;
begin
  if v = '' then return null; end if;
  if position('@' in v) > 0 then return v; end if;
  select u.email into r
    from public.pg_profiles p join auth.users u on u.id = p.id
   where lower(p.username) = v
   limit 1;
  return r;
end $$;

revoke all on function public.pg_login_email(text) from public;
grant execute on function public.pg_login_email(text) to anon, authenticated;

-- E-mail is OPTIONAL at sign-up. A player who gives none gets the synthetic address <id>@players.pgame.app
-- (same domain as config.js -> emailDomain). Nobody can open that mailbox, so with "Confirm email" ON
-- these accounts are confirmed automatically here. They cannot recover a password by e-mail.
-- If you changed emailDomain in config.js, change it below too.
create or replace function public.pg_autoconfirm_synthetic() returns trigger
language plpgsql security definer set search_path = public, pg_catalog as $$
begin
  if new.email like '%@players.pgame.app' and new.email_confirmed_at is null then
    new.email_confirmed_at := now();
  end if;
  return new;
end $$;

drop trigger if exists pg_autoconfirm_synthetic on auth.users;
create trigger pg_autoconfirm_synthetic
  before insert on auth.users
  for each row execute function public.pg_autoconfirm_synthetic();
