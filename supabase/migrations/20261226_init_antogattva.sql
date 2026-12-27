-- Antogattva Foundation & VeerSahayata Schema
-- Run this SQL in your Supabase Dashboard -> SQL Editor

-- 1. Newsletter subscribers (public insert only; emails stay private)
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;
grant usage on schema public to anon, authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;
grant select on public.newsletter_subscribers to authenticated;

drop policy if exists "Allow public newsletter signup" on public.newsletter_subscribers;
create policy "Allow public newsletter signup"
  on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow authenticated admin read newsletter" on public.newsletter_subscribers;
create policy "Allow authenticated admin read newsletter"
  on public.newsletter_subscribers
  for select
  to authenticated
  using (true);

-- 2. 80G Donation pledges (public insert only; donor PII/PAN stays private)
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  frequency text not null check (frequency in ('one-time', 'monthly')),
  amount integer not null check (amount >= 100),
  cause text not null,
  donor_name text not null,
  donor_email text not null,
  donor_phone text not null,
  donor_address text not null,
  donor_pan text,
  created_at timestamptz not null default now()
);

create index if not exists donations_created_at_idx on public.donations (created_at desc);

alter table public.donations enable row level security;
grant insert on public.donations to anon, authenticated;
grant select on public.donations to authenticated;

drop policy if exists "Allow public donation pledge insert" on public.donations;
create policy "Allow public donation pledge insert"
  on public.donations
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow authenticated admin read donations" on public.donations;
create policy "Allow authenticated admin read donations"
  on public.donations
  for select
  to authenticated
  using (true);

-- 3. Artisan shop orders (public insert only; customer PII stays private)
create table if not exists public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  notes text,
  items jsonb not null,
  grand_total integer not null check (grand_total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists shop_orders_created_at_idx on public.shop_orders (created_at desc);

alter table public.shop_orders enable row level security;
grant insert on public.shop_orders to anon, authenticated;
grant select on public.shop_orders to authenticated;

drop policy if exists "Allow public shop order insert" on public.shop_orders;
create policy "Allow public shop order insert"
  on public.shop_orders
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow authenticated admin read shop_orders" on public.shop_orders;
create policy "Allow authenticated admin read shop_orders"
  on public.shop_orders
  for select
  to authenticated
  using (true);

-- 4. VeerSahayata welfare cases
-- Note: Currently open for interactive portal & AGF desk demo.
-- Before production launch, restrict SELECT/UPDATE/DELETE to authenticated applicants (auth.uid()) and AGF staff roles.
create table if not exists public.veer_cases (
  id text primary key,
  area_id text not null,
  applicant_name text not null,
  data jsonb not null default '{}'::jsonb,
  status text not null default 'Submitted',
  log jsonb not null default '[]'::jsonb,
  approved integer not null default 0 check (approved >= 0),
  payment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists veer_cases_status_idx on public.veer_cases (status);
create index if not exists veer_cases_created_at_idx on public.veer_cases (created_at desc);

alter table public.veer_cases enable row level security;
grant select, insert, update, delete on public.veer_cases to anon, authenticated;

drop policy if exists "Allow portal read veer_cases" on public.veer_cases;
create policy "Allow portal read veer_cases"
  on public.veer_cases
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow portal insert veer_cases" on public.veer_cases;
create policy "Allow portal insert veer_cases"
  on public.veer_cases
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow portal update veer_cases" on public.veer_cases;
create policy "Allow portal update veer_cases"
  on public.veer_cases
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow portal delete veer_cases" on public.veer_cases;
create policy "Allow portal delete veer_cases"
  on public.veer_cases
  for delete
  to anon, authenticated
  using (true);
