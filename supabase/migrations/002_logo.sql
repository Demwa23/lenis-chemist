-- Adds the hospital logo setting. Run once in Supabase → SQL Editor.
-- (Already included in schema.sql; running schema.sql again does the same.)
alter table public.site_settings
  add column if not exists logo_path text,
  add column if not exists logo_has_name boolean not null default false;
