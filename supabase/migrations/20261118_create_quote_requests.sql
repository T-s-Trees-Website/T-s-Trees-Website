create extension if not exists pgcrypto;

-- Only these Auth user IDs may read customer requests or change their status.
create table if not exists public.owner_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  received_at timestamptz not null default now(),
  customer_name text not null check (char_length(customer_name) between 2 and 120),
  email text,
  phone text,
  service_type text not null check (service_type in ('Tree removal', 'Pruning', 'Stump grinding', 'Hedge trimming', 'Other')),
  description text not null check (char_length(description) between 10 and 2000),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Estimate scheduled')),
  constraint at_least_one_contact check (nullif(email, '') is not null or nullif(phone, '') is not null)
);

create index if not exists quote_requests_received_at_idx on public.quote_requests (received_at desc);
create index if not exists quote_requests_status_idx on public.quote_requests (status);

alter table public.owner_accounts enable row level security;
alter table public.quote_requests enable row level security;

revoke all on public.owner_accounts from anon, authenticated;
revoke all on public.quote_requests from anon, authenticated;
grant select on public.owner_accounts to authenticated;
grant select on public.quote_requests to authenticated;
grant update (status) on public.quote_requests to authenticated;

create policy "owner can identify own account"
on public.owner_accounts for select to authenticated
using (user_id = (select auth.uid()));

create policy "owner can read requests"
on public.quote_requests for select to authenticated
using (exists (
  select 1 from public.owner_accounts
  where user_id = (select auth.uid())
));

create policy "owner can update request status"
on public.quote_requests for update to authenticated
using (exists (
  select 1 from public.owner_accounts
  where user_id = (select auth.uid())
))
with check (exists (
  select 1 from public.owner_accounts
  where user_id = (select auth.uid())
));
