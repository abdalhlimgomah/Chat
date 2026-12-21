-- 008: deposits by electronic transfer (wallet) + admin approval.
-- Run once in the Supabase SQL Editor AFTER 001..006 and after the admin project's 007_admin_readonly.sql. Safe to run again.
--
-- Flow: player opens Deposit -> Mobile wallet -> picks provider -> sees the number to transfer to,
-- types the number he sent FROM, adds a photo of the receipt -> a request is saved as 'pending'.
-- The admin opens the separate admin project (plane-admin, tab "Deposit requests"), checks the data + photo, and presses Approve:
-- the amount is added to the player's balance in the same transaction.

-- 1) Admins: same table / function as the admin project's 007_admin_readonly.sql (created here only if missing)
create table if not exists public.pg_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.pg_admin_activity (
  id bigint generated always as identity primary key,
  admin_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now()
);
alter table public.pg_admin_activity enable row level security;
revoke all on public.pg_admin_activity from anon, authenticated;
-- let the activity log also record deposit decisions
alter table public.pg_admin_activity drop constraint if exists pg_admin_activity_action_check;
alter table public.pg_admin_activity add constraint pg_admin_activity_action_check
  check (action in ('dashboard_opened','rounds_exported','deposit_approved','deposit_rejected'));

-- 2) Numbers the player must transfer to (one row per provider). DEMO number for now:
create table if not exists public.pg_deposit_accounts (
  provider text primary key,
  name     text not null,
  number   text not null,
  active   boolean not null default true
);
insert into public.pg_deposit_accounts (provider, name, number) values
  ('vf','Vodafone','0102345678'),
  ('insta','Instapay','0102345678'),
  ('et','Etisalat','0102345678'),
  ('og','Orange Cash','0102345678'),
  ('telda','telda','0102345678')
on conflict (provider) do update set name = excluded.name;   -- keeps any number you already edited
update public.pg_deposit_accounts set active = false where provider = 'we';   -- old provider from the first version

-- 3) Deposit requests
create table if not exists public.pg_deposits (
  id           bigserial primary key,
  user_id      uuid not null references public.pg_profiles (id) on delete cascade,
  username     text not null,
  amount       numeric(14,2) not null check (amount between 15 and 20000),
  provider     text not null,
  to_number    text not null,
  from_number  text not null,
  proof_path   text not null,
  status       text not null default 'pending' check (status in ('pending','approved','rejected')),
  note         text,
  created_at   timestamptz not null default now(),
  reviewed_at  timestamptz,
  reviewed_by  uuid
);
create index if not exists pg_deposits_status_idx on public.pg_deposits (status, created_at desc);
create index if not exists pg_deposits_user_idx   on public.pg_deposits (user_id, created_at desc);

alter table public.pg_admins           enable row level security;
alter table public.pg_deposit_accounts enable row level security;
alter table public.pg_deposits         enable row level security;

drop policy if exists pg_deposit_accounts_read on public.pg_deposit_accounts;
create policy pg_deposit_accounts_read on public.pg_deposit_accounts for select to authenticated using (active);
drop policy if exists pg_deposits_self on public.pg_deposits;
create policy pg_deposits_self on public.pg_deposits for select to authenticated using (auth.uid() = user_id);

revoke all on public.pg_admins, public.pg_deposit_accounts, public.pg_deposits from anon, authenticated, public;
grant select on public.pg_deposit_accounts, public.pg_deposits to authenticated;

create or replace function public.pg_is_admin() returns boolean
language sql stable security definer set search_path = public, pg_catalog as $$
  select exists (select 1 from public.pg_admins a where a.user_id = auth.uid());
$$;

-- 4) Player: send a request (the receipt photo is uploaded first, then this is called)
create or replace function public.pg_submit_deposit(p_provider text, p_amount numeric, p_from_number text, p_proof_path text)
returns json language plpgsql security definer set search_path = public, pg_catalog as $$
declare uid uuid := auth.uid(); a public.pg_deposit_accounts; pr public.pg_profiles; amt numeric := round(p_amount, 2); fn text := regexp_replace(coalesce(p_from_number,''), '\s', '', 'g'); new_id bigint;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if amt is null or amt < 15 or amt > 20000 then raise exception 'BAD_AMOUNT'; end if;
  if fn !~ '^01[0-9]{9}$' then raise exception 'BAD_NUMBER'; end if;
  if p_proof_path is null or split_part(p_proof_path, '/', 1) <> uid::text then raise exception 'BAD_PROOF'; end if;
  select * into a from public.pg_deposit_accounts where provider = p_provider and active;
  if not found then raise exception 'BAD_PROVIDER'; end if;
  if (select count(*) from public.pg_deposits where user_id = uid and status = 'pending') >= 3 then raise exception 'TOO_MANY_PENDING'; end if;
  select * into pr from public.pg_profiles where id = uid;
  insert into public.pg_deposits (user_id, username, amount, provider, to_number, from_number, proof_path)
  values (uid, pr.username, amt, p_provider, a.number, fn, p_proof_path) returning id into new_id;
  return json_build_object('id', new_id, 'status', 'pending');
end $$;

-- 5) Admin: list requests (with the player's current balance)
create or replace function public.pg_admin_deposits(p_status text default 'pending')
returns table (id bigint, user_id uuid, username text, amount numeric, provider text, provider_name text, to_number text,
               from_number text, proof_path text, status text, note text, created_at timestamptz, reviewed_at timestamptz, balance numeric)
language plpgsql stable security definer set search_path = public, pg_catalog as $$
begin
  if not public.pg_is_admin() then raise exception 'NOT_ADMIN'; end if;
  return query
    select d.id, d.user_id, d.username, d.amount, d.provider, coalesce(a.name, d.provider), d.to_number,
           d.from_number, d.proof_path, d.status, d.note, d.created_at, d.reviewed_at, p.balance
      from public.pg_deposits d
      left join public.pg_deposit_accounts a on a.provider = d.provider
      left join public.pg_profiles p on p.id = d.user_id
     where (p_status is null or p_status = 'all' or d.status = p_status)
     order by d.created_at desc limit 200;
end $$;

-- 6) Admin: approve (adds the amount to the balance, once) or reject
create or replace function public.pg_admin_review_deposit(p_id bigint, p_approve boolean, p_note text default null)
returns json language plpgsql security definer set search_path = public, pg_catalog as $$
declare d public.pg_deposits; bal numeric;
begin
  if not public.pg_is_admin() then raise exception 'NOT_ADMIN'; end if;
  select * into d from public.pg_deposits where id = p_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if d.status <> 'pending' then raise exception 'ALREADY_REVIEWED'; end if;
  if p_approve then
    update public.pg_profiles set balance = balance + d.amount where id = d.user_id returning balance into bal;
    update public.pg_deposits set status = 'approved', reviewed_at = now(), reviewed_by = auth.uid(), note = p_note where id = p_id;
  else
    select balance into bal from public.pg_profiles where id = d.user_id;
    update public.pg_deposits set status = 'rejected', reviewed_at = now(), reviewed_by = auth.uid(), note = p_note where id = p_id;
  end if;
  insert into public.pg_admin_activity (admin_id, action) values (auth.uid(), case when p_approve then 'deposit_approved' else 'deposit_rejected' end);
  return json_build_object('status', case when p_approve then 'approved' else 'rejected' end, 'balance', bal);
end $$;

revoke all on function public.pg_is_admin(), public.pg_submit_deposit(text,numeric,text,text),
  public.pg_admin_deposits(text), public.pg_admin_review_deposit(bigint,boolean,text) from public, anon;
grant execute on function public.pg_is_admin(), public.pg_submit_deposit(text,numeric,text,text),
  public.pg_admin_deposits(text), public.pg_admin_review_deposit(bigint,boolean,text) to authenticated;

-- 7) Storage bucket for the receipt photos (private: only the owner and admins can see a photo)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('deposit-proofs', 'deposit-proofs', false, 20971520, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 20971520, allowed_mime_types = array['image/jpeg','image/png','image/webp','application/pdf'];

drop policy if exists pg_proofs_insert on storage.objects;
create policy pg_proofs_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'deposit-proofs' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists pg_proofs_select on storage.objects;
create policy pg_proofs_select on storage.objects for select to authenticated
  using (bucket_id = 'deposit-proofs' and ((storage.foldername(name))[1] = auth.uid()::text or public.pg_is_admin()));

-- 8) Admin account: already done if you followed the admin project's README (pg_admins). Otherwise run this line alone:
-- insert into public.pg_admins (user_id) select id from auth.users where email = 'you@example.com' on conflict do nothing;
