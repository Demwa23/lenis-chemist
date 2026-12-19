-- =====================================================================
-- Pharmacy showcase – Supabase schema, security policies and storage rules
-- Run this whole file once in Supabase → SQL Editor → New query → Run.
-- It is safe to re-run: it uses IF NOT EXISTS / OR REPLACE where possible.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- Types ----------------------------------------------------
do $$ begin
  create type availability_status as enum ('in_stock', 'low_stock', 'out_of_stock', 'on_request');
exception when duplicate_object then null; end $$;

do $$ begin
  -- otc               = general sale, over the counter
  -- pharmacy_only     = sold only after a pharmacist consultation
  -- prescription_only = POM, dispensed only against a valid prescription
  create type prescription_class as enum ('otc', 'pharmacy_only', 'prescription_only');
exception when duplicate_object then null; end $$;

do $$ begin
  create type product_status as enum ('published', 'hidden', 'archived');
exception when duplicate_object then null; end $$;

-- ---------- Administrators ------------------------------------------
-- Only users listed here can change anything. Public sign-up does not grant access.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Categories ----------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  icon text default 'pill',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Products ------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id uuid references public.categories (id) on delete set null,
  brand text,
  short_description text,
  description text,
  price numeric(10, 2) check (price is null or price >= 0),
  show_price boolean not null default false,
  availability availability_status not null default 'in_stock',
  prescription prescription_class not null default 'otc',
  specifications jsonb not null default '[]'::jsonb,
  status product_status not null default 'published',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_status_idx on public.products (status);
create index if not exists products_featured_idx on public.products (is_featured) where is_featured;

-- ---------- Product images ------------------------------------------
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  alt_text text,
  is_primary boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists product_images_product_idx on public.product_images (product_id);
-- At most one main image per product.
create unique index if not exists product_images_one_primary
  on public.product_images (product_id) where is_primary;

-- ---------- Site settings (single row) ------------------------------
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  pharmacy_name text not null default 'My Pharmacy',
  tagline text,
  phone text,
  whatsapp text,
  email text,
  address text,
  maps_url text,
  maps_embed_query text,
  opening_hours jsonb not null default '[]'::jsonb,
  ppb_licence text,
  updated_at timestamptz not null default now()
);
alter table public.site_settings
  add column if not exists brand_color text
  check (brand_color is null or brand_color ~ '^#[0-9a-fA-F]{6}$');
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- ---------- updated_at triggers -------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists categories_touch on public.categories;
create trigger categories_touch before update on public.categories
  for each row execute function public.touch_updated_at();

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

drop trigger if exists settings_touch on public.site_settings;
create trigger settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------- Row Level Security --------------------------------------
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.site_settings enable row level security;

-- admins: a signed-in user may only check their own row; nobody can write via the API.
drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- categories: public sees active ones, admins see and change everything.
drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories
  for select using (is_active or public.is_admin());
drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- products: public sees published only; hidden and archived stay private.
drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products
  for select using (status = 'published' or public.is_admin());
drop policy if exists "products admin write" on public.products;
create policy "products admin write" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- product images: visible when their product is visible.
drop policy if exists "images public read" on public.product_images;
create policy "images public read" on public.product_images
  for select using (
    public.is_admin() or exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'published'
    )
  );
drop policy if exists "images admin write" on public.product_images;
create policy "images admin write" on public.product_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- settings: readable by all, editable by admins.
drop policy if exists "settings public read" on public.site_settings;
create policy "settings public read" on public.site_settings for select using (true);
drop policy if exists "settings admin write" on public.site_settings;
create policy "settings admin write" on public.site_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Table privileges (RLS still applies on top of these).
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.product_images, public.site_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_images to authenticated;
grant update on public.site_settings to authenticated;
grant select on public.admins to authenticated;

-- ---------- Storage: product photographs ----------------------------
-- Public bucket: anyone can VIEW product photos; only admins can upload/replace/delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product images public read" on storage.objects;
create policy "product images public read" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "product images admin insert" on storage.objects;
create policy "product images admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin update" on storage.objects;
create policy "product images admin update" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin delete" on storage.objects;
create policy "product images admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());

-- ---------- Make yourself an administrator --------------------------
-- 1. Supabase → Authentication → Users → "Add user" (email + strong password).
-- 2. Then run (replace the email):
--    insert into public.admins (user_id)
--    select id from auth.users where email = 'owner@example.com';
