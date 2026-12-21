-- 010: player notifications (inbox). Run AFTER 009_withdrawals.sql. Safe to run again.
-- A row is created automatically when the admin approves / rejects a deposit or a withdrawal.
-- The player reads his own rows only; opening the notifications page marks them as read.

create table if not exists public.pg_notifications (
  id         bigserial primary key,
  user_id    uuid not null references public.pg_profiles (id) on delete cascade,
  kind       text not null check (kind in ('deposit_approved','deposit_rejected','withdrawal_approved','withdrawal_rejected')),
  amount     numeric(14,2),
  provider   text,
  to_number  text,
  ref_id     bigint,      -- id of the deposit / withdrawal request this message is about
  created_at timestamptz not null default now(),
  read_at    timestamptz
);
alter table public.pg_notifications add column if not exists ref_id bigint;
create index if not exists pg_notifications_user_idx on public.pg_notifications (user_id, created_at desc);
create index if not exists pg_notifications_unread_idx on public.pg_notifications (user_id) where read_at is null;

alter table public.pg_notifications enable row level security;
drop policy if exists pg_notifications_self on public.pg_notifications;
create policy pg_notifications_self on public.pg_notifications for select to authenticated using (auth.uid() = user_id);
revoke all on public.pg_notifications from anon, authenticated, public;
grant select on public.pg_notifications to authenticated;

-- Player: mark all his notifications as read
create or replace function public.pg_mark_notifications_read()
returns integer language plpgsql security definer set search_path = public, pg_catalog as $$
declare n integer;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  update public.pg_notifications set read_at = now() where user_id = auth.uid() and read_at is null;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.pg_mark_notifications_read() from public, anon;
grant execute on function public.pg_mark_notifications_read() to authenticated;

-- Admin review of a deposit: same as 008 + a notification for the player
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
  insert into public.pg_notifications (user_id, kind, amount, provider, ref_id)
  values (d.user_id, case when p_approve then 'deposit_approved' else 'deposit_rejected' end, d.amount, d.provider, d.id);
  return json_build_object('status', case when p_approve then 'approved' else 'rejected' end, 'balance', bal);
end $$;

-- Admin review of a withdrawal: same as 009 + a notification for the player
create or replace function public.pg_admin_review_withdrawal(p_id bigint, p_approve boolean, p_note text default null)
returns json language plpgsql security definer set search_path = public, pg_catalog as $$
declare w public.pg_withdrawals; bal numeric;
begin
  if not public.pg_is_admin() then raise exception 'NOT_ADMIN'; end if;
  select * into w from public.pg_withdrawals where id = p_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if w.status <> 'pending' then raise exception 'ALREADY_REVIEWED'; end if;
  if p_approve then
    select balance into bal from public.pg_profiles where id = w.user_id;
    update public.pg_withdrawals set status = 'approved', reviewed_at = now(), reviewed_by = auth.uid(), note = p_note where id = p_id;
  else
    update public.pg_profiles set balance = balance + w.amount where id = w.user_id returning balance into bal;
    update public.pg_withdrawals set status = 'rejected', reviewed_at = now(), reviewed_by = auth.uid(), note = p_note where id = p_id;
  end if;
  insert into public.pg_admin_activity (admin_id, action) values (auth.uid(), case when p_approve then 'withdrawal_approved' else 'withdrawal_rejected' end);
  insert into public.pg_notifications (user_id, kind, amount, provider, to_number, ref_id)
  values (w.user_id, case when p_approve then 'withdrawal_approved' else 'withdrawal_rejected' end, w.amount, w.provider, w.to_number, w.id);
  return json_build_object('status', case when p_approve then 'approved' else 'rejected' end, 'balance', bal);
end $$;
