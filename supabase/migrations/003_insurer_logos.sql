-- Adds logos for insurers. Run once in Supabase → SQL Editor.
-- (Already included in schema.sql; running schema.sql again does the same.)
alter table public.site_settings
  add column if not exists insurer_logos jsonb not null default '{}'::jsonb;
