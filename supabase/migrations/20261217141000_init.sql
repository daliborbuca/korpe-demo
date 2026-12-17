-- Demo schema for abandoned carts, review triage, and model-call cost.
-- Product prices are EUR. Cart line prices use the cart currency.
-- exchange_rates.eur_per_unit is how many EUR one unit of that currency is worth.
-- Public ids are uuid. The demo is small, so gen_random_uuid() is enough.
-- Foreign keys are indexed. service_role bypasses RLS and is used by the seed.

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(10, 2) not null check (price >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  country_code text not null check (country_code in ('SI', 'HR', 'HU', 'CZ', 'SK', 'RO')),
  language text not null check (language in ('sl', 'hr', 'hu', 'cs', 'sk', 'ro')),
  currency text not null check (currency in ('EUR', 'HUF', 'CZK', 'RON')),
  created_at timestamptz not null default now()
);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  status text not null default 'abandoned' check (status in ('abandoned', 'contacted')),
  currency text not null check (currency in ('EUR', 'HUF', 'CZK', 'RON')),
  abandoned_at timestamptz not null default now()
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  product_id uuid not null references public.products (id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0)
);

create table public.email_drafts (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  subject text not null,
  body text not null,
  language text not null check (language in ('sl', 'hr', 'hu', 'cs', 'sk', 'ro')),
  status text not null default 'draft' check (status in ('draft', 'approved', 'rejected')),
  approved_at timestamptz,
  approved_by uuid,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products (id) on delete set null,
  customer_id uuid references public.customers (id) on delete set null,
  language text not null check (language in ('sl', 'hr', 'hu', 'cs', 'sk', 'ro')),
  rating integer not null check (rating between 1 and 5),
  body text not null,
  category text check (category in ('praise', 'complaint', 'question')),
  created_at timestamptz not null default now()
);

create table public.llm_calls (
  id uuid primary key default gen_random_uuid(),
  model text not null,
  input_tokens integer not null check (input_tokens >= 0),
  output_tokens integer not null check (output_tokens >= 0),
  cost_usd numeric(12, 6) not null check (cost_usd >= 0),
  purpose text not null,
  created_at timestamptz not null default now()
);

create table public.exchange_rates (
  currency text primary key check (currency in ('EUR', 'HUF', 'CZK', 'RON')),
  eur_per_unit numeric(10, 6) not null check (eur_per_unit > 0)
);

create index carts_customer_id_idx on public.carts (customer_id);
create index cart_items_cart_id_idx on public.cart_items (cart_id);
create index cart_items_product_id_idx on public.cart_items (product_id);
create index email_drafts_cart_id_idx on public.email_drafts (cart_id);
create index reviews_product_id_idx on public.reviews (product_id);
create index reviews_customer_id_idx on public.reviews (customer_id);

alter table public.products enable row level security;
alter table public.products force row level security;
create policy products_authenticated_all
  on public.products
  for all
  to authenticated
  using (true)
  with check (true);
revoke all on table public.products from public, anon;
grant select, insert, update, delete on table public.products to authenticated, service_role;

alter table public.customers enable row level security;
alter table public.customers force row level security;
create policy customers_authenticated_all
  on public.customers
  for all
  to authenticated
  using (true)
  with check (true);
revoke all on table public.customers from public, anon;
grant select, insert, update, delete on table public.customers to authenticated, service_role;

alter table public.carts enable row level security;
alter table public.carts force row level security;
create policy carts_authenticated_all
  on public.carts
  for all
  to authenticated
  using (true)
  with check (true);
revoke all on table public.carts from public, anon;
grant select, insert, update, delete on table public.carts to authenticated, service_role;

alter table public.cart_items enable row level security;
alter table public.cart_items force row level security;
create policy cart_items_authenticated_all
  on public.cart_items
  for all
  to authenticated
  using (true)
  with check (true);
revoke all on table public.cart_items from public, anon;
grant select, insert, update, delete on table public.cart_items to authenticated, service_role;

alter table public.email_drafts enable row level security;
alter table public.email_drafts force row level security;
create policy email_drafts_authenticated_all
  on public.email_drafts
  for all
  to authenticated
  using (true)
  with check (true);
revoke all on table public.email_drafts from public, anon;
grant select, insert, update, delete on table public.email_drafts to authenticated, service_role;

alter table public.reviews enable row level security;
alter table public.reviews force row level security;
create policy reviews_authenticated_all
  on public.reviews
  for all
  to authenticated
  using (true)
  with check (true);
revoke all on table public.reviews from public, anon;
grant select, insert, update, delete on table public.reviews to authenticated, service_role;

alter table public.llm_calls enable row level security;
alter table public.llm_calls force row level security;
create policy llm_calls_authenticated_all
  on public.llm_calls
  for all
  to authenticated
  using (true)
  with check (true);
revoke all on table public.llm_calls from public, anon;
grant select, insert, update, delete on table public.llm_calls to authenticated, service_role;

alter table public.exchange_rates enable row level security;
alter table public.exchange_rates force row level security;
create policy exchange_rates_authenticated_all
  on public.exchange_rates
  for all
  to authenticated
  using (true)
  with check (true);
revoke all on table public.exchange_rates from public, anon;
grant select, insert, update, delete on table public.exchange_rates to authenticated, service_role;
