-- Preço Certo - RLS e políticas
begin;

-- Habilita RLS
alter table public.profiles enable row level security;
alter table public.cities enable row level security;
alter table public.supermarkets enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.prices enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.shopping_list_items enable row level security;

-- Helpers
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

create or replace function public.is_supermarket_owner(supermarket_uuid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.supermarkets s
    where s.id = supermarket_uuid and s.owner_profile_id = auth.uid()
  );
$$;

-- PROFILES
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
for select using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
for insert with check (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
for update
using (id = auth.uid() or public.is_admin())
with check (
  (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()))
  or public.is_admin()
);

-- CITIES (leitura pública, escrita admin)
drop policy if exists cities_select_public on public.cities;
create policy cities_select_public on public.cities
for select using (true);

drop policy if exists cities_admin_write on public.cities;
create policy cities_admin_write on public.cities
for all using (public.is_admin()) with check (public.is_admin());

-- SUPERMARKETS
-- Público: vê apenas ativos (ou dono vê o próprio)
drop policy if exists supermarkets_select_public_or_owner on public.supermarkets;
create policy supermarkets_select_public_or_owner on public.supermarkets
for select using (
  status = 'active'
  or owner_profile_id = auth.uid()
  or public.is_admin()
);

-- Autoatendimento: usuário autenticado cria seu supermercado
drop policy if exists supermarkets_insert_owner on public.supermarkets;
create policy supermarkets_insert_owner on public.supermarkets
for insert
with check (
  auth.uid() is not null
  and owner_profile_id = auth.uid()
  and public.is_admin() = false
  and status = 'pending'
);

drop policy if exists supermarkets_insert_admin on public.supermarkets;
create policy supermarkets_insert_admin on public.supermarkets
for insert
with check (public.is_admin());

-- Dono atualiza o próprio (não muda owner). Admin pode tudo.
drop policy if exists supermarkets_update_owner_or_admin on public.supermarkets;
create policy supermarkets_update_owner_or_admin on public.supermarkets
for update
using (owner_profile_id = auth.uid() or public.is_admin())
with check (owner_profile_id = auth.uid() or public.is_admin());

drop policy if exists supermarkets_delete_admin on public.supermarkets;
create policy supermarkets_delete_admin on public.supermarkets
for delete using (public.is_admin());

-- CATEGORIES / PRODUCTS (catálogo público, escrita admin por padrão no MVP)
drop policy if exists categories_select_public on public.categories;
create policy categories_select_public on public.categories
for select using (true);

drop policy if exists categories_admin_write on public.categories;
create policy categories_admin_write on public.categories
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_select_public on public.products;
create policy products_select_public on public.products
for select using (true);

drop policy if exists products_insert_authenticated on public.products;
create policy products_insert_authenticated on public.products
for insert with check (auth.uid() is not null);

drop policy if exists products_update_admin on public.products;
create policy products_update_admin on public.products
for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_delete_admin on public.products;
create policy products_delete_admin on public.products
for delete using (public.is_admin());

-- PRICES
drop policy if exists prices_select_public on public.prices;
create policy prices_select_public on public.prices
for select using (
  exists (
    select 1 from public.supermarkets s
    where s.id = prices.supermarket_id
      and (s.status = 'active' or s.owner_profile_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists prices_insert_owner on public.prices;
create policy prices_insert_owner on public.prices
for insert with check (public.is_supermarket_owner(supermarket_id) or public.is_admin());

drop policy if exists prices_update_owner on public.prices;
create policy prices_update_owner on public.prices
for update using (public.is_supermarket_owner(supermarket_id) or public.is_admin())
with check (public.is_supermarket_owner(supermarket_id) or public.is_admin());

drop policy if exists prices_delete_owner on public.prices;
create policy prices_delete_owner on public.prices
for delete using (public.is_supermarket_owner(supermarket_id) or public.is_admin());

-- SHOPPING LISTS (apenas dono)
drop policy if exists shopping_lists_owner_select on public.shopping_lists;
create policy shopping_lists_owner_select on public.shopping_lists
for select using (consumer_profile_id = auth.uid() or public.is_admin());

drop policy if exists shopping_lists_owner_insert on public.shopping_lists;
create policy shopping_lists_owner_insert on public.shopping_lists
for insert with check (consumer_profile_id = auth.uid() or public.is_admin());

drop policy if exists shopping_lists_owner_update on public.shopping_lists;
create policy shopping_lists_owner_update on public.shopping_lists
for update using (consumer_profile_id = auth.uid() or public.is_admin())
with check (consumer_profile_id = auth.uid() or public.is_admin());

drop policy if exists shopping_lists_owner_delete on public.shopping_lists;
create policy shopping_lists_owner_delete on public.shopping_lists
for delete using (consumer_profile_id = auth.uid() or public.is_admin());

-- SHOPPING LIST ITEMS (somente dono da lista)
drop policy if exists shopping_list_items_owner_select on public.shopping_list_items;
create policy shopping_list_items_owner_select on public.shopping_list_items
for select using (
  exists (
    select 1 from public.shopping_lists l
    where l.id = shopping_list_items.list_id
      and (l.consumer_profile_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists shopping_list_items_owner_insert on public.shopping_list_items;
create policy shopping_list_items_owner_insert on public.shopping_list_items
for insert with check (
  exists (
    select 1 from public.shopping_lists l
    where l.id = shopping_list_items.list_id
      and (l.consumer_profile_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists shopping_list_items_owner_update on public.shopping_list_items;
create policy shopping_list_items_owner_update on public.shopping_list_items
for update using (
  exists (
    select 1 from public.shopping_lists l
    where l.id = shopping_list_items.list_id
      and (l.consumer_profile_id = auth.uid() or public.is_admin())
  )
) with check (
  exists (
    select 1 from public.shopping_lists l
    where l.id = shopping_list_items.list_id
      and (l.consumer_profile_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists shopping_list_items_owner_delete on public.shopping_list_items;
create policy shopping_list_items_owner_delete on public.shopping_list_items
for delete using (
  exists (
    select 1 from public.shopping_lists l
    where l.id = shopping_list_items.list_id
      and (l.consumer_profile_id = auth.uid() or public.is_admin())
  )
);

-- Grants (RLS ainda aplica)
grant usage on schema public to anon, authenticated;
grant select on public.cities, public.supermarkets, public.categories, public.products, public.prices, public.product_price_comparisons to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.shopping_lists, public.shopping_list_items to authenticated;
grant insert, update on public.supermarkets, public.prices to authenticated;
grant insert on public.products to authenticated;

commit;
