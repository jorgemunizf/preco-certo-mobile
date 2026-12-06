-- Preço Certo - schema inicial (MVP)
-- Decisões: sem e-commerce/pagamentos/entrega; cidade piloto configurável.

begin;

create extension if not exists pgcrypto;

-- Enums
do $$ begin
  create type public.user_role as enum ('consumer', 'supermarket_admin', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.supermarket_status as enum ('pending', 'active', 'suspended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.price_source as enum ('manual', 'import');
exception when duplicate_object then null; end $$;

-- Util: updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Perfis (1:1 com auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'consumer',
  display_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Cria profile automaticamente no signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, display_name)
  values (
    new.id,
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'consumer'),
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Cidades (piloto configurável)
create table if not exists public.cities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  state char(2) not null,
  slug text not null unique,
  is_pilot boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint cities_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

-- Supermercados (autoatendimento)
create table if not exists public.supermarkets (
  id uuid primary key default gen_random_uuid(),
  owner_profile_id uuid not null references public.profiles(id) on delete restrict,
  city_id uuid not null references public.cities(id) on delete restrict,
  name text not null,
  slug text not null unique,
  cnpj text,
  phone text,
  address_line text,
  neighborhood text,
  latitude numeric(10,7),
  longitude numeric(10,7),
  logo_url text,
  status public.supermarket_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint supermarkets_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index if not exists idx_supermarkets_city on public.supermarkets(city_id);
create index if not exists idx_supermarkets_owner on public.supermarkets(owner_profile_id);
create index if not exists idx_supermarkets_status on public.supermarkets(status);

drop trigger if exists trg_supermarkets_updated_at on public.supermarkets;
create trigger trg_supermarkets_updated_at
before update on public.supermarkets
for each row execute function public.set_updated_at();

-- Categorias
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon text,
  sort_order int not null default 0
);

-- Produtos (catálogo global)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  brand text,
  barcode text unique,
  unit text not null default 'un',
  package_quantity numeric(10,3),
  image_url text,
  normalized_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_name on public.products using gin (to_tsvector('portuguese', coalesce(name,'') || ' ' || coalesce(brand,'')));
create index if not exists idx_products_barcode on public.products(barcode);
create index if not exists idx_products_category on public.products(category_id);

create or replace function public.set_product_normalized_name()
returns trigger
language plpgsql
as $$
begin
  new.normalized_name = lower(unaccent(coalesce(new.name,'')));
  return new;
end;
$$;

-- unaccent pode não estar disponível; fallback seguro
create or replace function public.safe_normalize_product_name()
returns trigger
language plpgsql
as $$
begin
  begin
    new.normalized_name = lower(unaccent(coalesce(new.name,'')));
  exception when undefined_function then
    new.normalized_name = lower(coalesce(new.name,''));
  end;
  return new;
end;
$$;

drop trigger if exists trg_products_normalized_name on public.products;
create trigger trg_products_normalized_name
before insert or update of name on public.products
for each row execute function public.safe_normalize_product_name();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- Preços por supermercado/produto
create table if not exists public.prices (
  id uuid primary key default gen_random_uuid(),
  supermarket_id uuid not null references public.supermarkets(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  price_cents integer not null check (price_cents >= 0),
  promo_price_cents integer check (promo_price_cents is null or promo_price_cents >= 0),
  is_promo boolean not null default false,
  source public.price_source not null default 'manual',
  checked_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint prices_one_per_supermarket_product unique (supermarket_id, product_id)
);

create index if not exists idx_prices_product on public.prices(product_id);
create index if not exists idx_prices_supermarket on public.prices(supermarket_id);
create index if not exists idx_prices_effective on public.prices ((coalesce(promo_price_cents, price_cents)));

drop trigger if exists trg_prices_updated_at on public.prices;
create trigger trg_prices_updated_at
before update on public.prices
for each row execute function public.set_updated_at();

-- Listas de compras (somente consumidor autenticado)
create table if not exists public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  consumer_profile_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  city_id uuid references public.cities(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shopping_lists_owner on public.shopping_lists(consumer_profile_id);

drop trigger if exists trg_shopping_lists_updated_at on public.shopping_lists;
create trigger trg_shopping_lists_updated_at
before update on public.shopping_lists
for each row execute function public.set_updated_at();

create table if not exists public.shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.shopping_lists(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  custom_name text,
  quantity numeric(10,3) not null default 1 check (quantity > 0),
  is_checked boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shopping_list_items_name_or_product check (product_id is not null or (custom_name is not null and length(trim(custom_name)) > 0))
);

create index if not exists idx_shopping_list_items_list on public.shopping_list_items(list_id);
create index if not exists idx_shopping_list_items_product on public.shopping_list_items(product_id);

drop trigger if exists trg_shopping_list_items_updated_at on public.shopping_list_items;
create trigger trg_shopping_list_items_updated_at
before update on public.shopping_list_items
for each row execute function public.set_updated_at();

-- View de comparação (pública)
create or replace view public.product_price_comparisons as
select
  p.id as product_id,
  p.name as product_name,
  p.brand,
  p.barcode,
  p.unit,
  p.package_quantity,
  p.image_url,
  s.id as supermarket_id,
  s.name as supermarket_name,
  s.city_id,
  c.slug as city_slug,
  pr.price_cents,
  pr.promo_price_cents,
  coalesce(pr.promo_price_cents, pr.price_cents) as effective_price_cents,
  pr.is_promo,
  pr.checked_at
from public.prices pr
join public.products p on p.id = pr.product_id
join public.supermarkets s on s.id = pr.supermarket_id
join public.cities c on c.id = s.city_id
where s.status = 'active' and c.is_active = true;

commit;
