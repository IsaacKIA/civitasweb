-- ============================================================================
-- CIVITAS ESTATE & MAINTENANCE — SUPABASE SCHEMA & ROW LEVEL SECURITY (RLS)
-- Run this once in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

-- 1. Operations & Financial Control System State (CEO / Management Only)
create table if not exists public.ops_state (
  id text primary key default 'primary',
  state jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table public.ops_state enable row level security;

drop policy if exists "Authenticated management can read ops_state" on public.ops_state;
create policy "Authenticated management can read ops_state"
  on public.ops_state
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated management can insert ops_state" on public.ops_state;
create policy "Authenticated management can insert ops_state"
  on public.ops_state
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated management can update ops_state" on public.ops_state;
create policy "Authenticated management can update ops_state"
  on public.ops_state
  for update
  to authenticated
  using (true)
  with check (true);

-- 2. Smart Quotes (Public insert for customer quotes; Authenticated management read/update)
create table if not exists public.quotes (
  reference text primary key,
  inputs jsonb not null,
  price_list_version text not null,
  lines jsonb not null,
  total numeric not null,
  status text not null,
  admin_status text not null default 'Pending',
  reasons jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  valid_until text not null,
  customer_contact jsonb not null,
  change_log jsonb
);

alter table public.quotes enable row level security;

drop policy if exists "Anyone can submit a quote" on public.quotes;
create policy "Anyone can submit a quote"
  on public.quotes
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated management can read quotes" on public.quotes;
create policy "Authenticated management can read quotes"
  on public.quotes
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated management can update quotes" on public.quotes;
create policy "Authenticated management can update quotes"
  on public.quotes
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated management can delete quotes" on public.quotes;
create policy "Authenticated management can delete quotes"
  on public.quotes
  for delete
  to authenticated
  using (true);
