-- Run once in Supabase Dashboard → SQL Editor → New query.
-- Each signed-in user can read and change only their own profile row.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  contact_number text not null,
  pincode text not null check (pincode ~ '^[0-9]{6}$'),
  address text not null default '',
  address_method text not null default 'manual' check (address_method in ('manual', 'location')),
  location_lat double precision,
  location_lng double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Also upgrades profiles created by the earlier profile setup.
alter table public.profiles add column if not exists address text not null default '';
alter table public.profiles add column if not exists address_method text not null default 'manual';
alter table public.profiles add column if not exists location_lat double precision;
alter table public.profiles add column if not exists location_lng double precision;

alter table public.profiles enable row level security;
grant select, insert, update on public.profiles to authenticated;

drop policy if exists "Customers can read own profile" on public.profiles;
create policy "Customers can read own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Customers can insert own profile" on public.profiles;
create policy "Customers can insert own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Customers can update own profile" on public.profiles;
create policy "Customers can update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
