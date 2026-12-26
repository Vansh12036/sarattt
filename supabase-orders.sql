-- Run once in Supabase Dashboard → SQL Editor → New query.
-- Customers can submit and read only their own pending orders.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  order_total numeric(10, 2) not null check (order_total >= 0),
  payment_method text not null check (payment_method in ('upi', 'cod')),
  payment_reference text,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'rejected')),
  order_status text not null default 'pending_verification' check (order_status in ('pending_verification', 'confirmed', 'cancelled')),
  items jsonb not null,
  delivery_details jsonb not null,
  created_at timestamptz not null default now(),
  constraint upi_orders_need_reference check (payment_method <> 'upi' or length(trim(payment_reference)) >= 6)
);

alter table public.orders enable row level security;
grant select, insert on public.orders to authenticated;

drop policy if exists "Customers can read own orders" on public.orders;
create policy "Customers can read own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = customer_id);

drop policy if exists "Customers can submit own pending orders" on public.orders;
create policy "Customers can submit own pending orders"
  on public.orders for insert to authenticated
  with check (
    (select auth.uid()) = customer_id
    and payment_status = 'pending'
    and (
      (payment_method = 'upi' and order_status = 'pending_verification')
      or (payment_method = 'cod' and order_status = 'confirmed' and payment_reference is null)
    )
  );
