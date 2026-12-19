-- Adds a brand colour that can be changed from the dashboard (Pharmacy details).
-- Safe to run more than once. New sites get this from schema.sql automatically.
alter table public.site_settings
  add column if not exists brand_color text
  check (brand_color is null or brand_color ~ '^#[0-9a-fA-F]{6}$');

-- Make the API see the new column straight away.
notify pgrst, 'reload schema';
