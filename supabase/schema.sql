-- =====================================================================
-- Hospital website – Supabase schema, security policies and storage rules
-- Run this whole file once in Supabase → SQL Editor → New query → Run.
-- It is safe to re-run.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- Types ----------------------------------------------------
do $$ begin
  create type appointment_status as enum ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');
exception when duplicate_object then null; end $$;

do $$ begin
  create type message_status as enum ('new', 'read', 'archived');
exception when duplicate_object then null; end $$;

-- ---------- Administrators ------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- Hospital details (single row) ---------------------------
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  hospital_name text not null default 'Hospital',
  tagline text default 'Compassionate care, modern medicine',
  phone text,
  emergency_phone text,
  ambulance_phone text,
  whatsapp text,
  email text,
  address text,
  maps_url text,
  maps_embed_query text,
  opening_hours jsonb not null default '[]'::jsonb,   -- [{ "label": "Outpatient", "hours": "Mon–Sat 8am–8pm" }]
  visiting_hours jsonb not null default '[]'::jsonb,  -- same shape
  insurers text[] not null default '{}',
  insurer_logos jsonb not null default '{}'::jsonb, -- { "AAR": "branding/….png" }
  stats jsonb not null default '[]'::jsonb,           -- [{ "value": "120", "label": "Beds" }]
  about text,
  mission text,
  vision text,
  licence text,
  slot_minutes int not null default 30 check (slot_minutes between 10 and 120),
  booking_days_ahead int not null default 30 check (booking_days_ahead between 1 and 180),
  booking_enabled boolean not null default true,
  announcement text,
  logo_path text,
  logo_has_name boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- Upgrading a database that already has a site_settings table (e.g. from the
-- pharmacy website): add any columns it is missing. Existing contacts are kept.
alter table public.site_settings
  add column if not exists hospital_name text not null default 'Hospital',
  add column if not exists tagline text default 'Compassionate care, modern medicine',
  add column if not exists phone text,
  add column if not exists emergency_phone text,
  add column if not exists ambulance_phone text,
  add column if not exists whatsapp text,
  add column if not exists email text,
  add column if not exists address text,
  add column if not exists maps_url text,
  add column if not exists maps_embed_query text,
  add column if not exists opening_hours jsonb not null default '[]'::jsonb,
  add column if not exists visiting_hours jsonb not null default '[]'::jsonb,
  add column if not exists insurers text[] not null default '{}',
  add column if not exists insurer_logos jsonb not null default '{}'::jsonb,
  add column if not exists stats jsonb not null default '[]'::jsonb,
  add column if not exists about text,
  add column if not exists mission text,
  add column if not exists vision text,
  add column if not exists licence text,
  add column if not exists slot_minutes int not null default 30,
  add column if not exists booking_days_ahead int not null default 30,
  add column if not exists booking_enabled boolean not null default true,
  add column if not exists announcement text,
  add column if not exists logo_path text,
  add column if not exists logo_has_name boolean not null default false,
  add column if not exists updated_at timestamptz not null default now();


-- ---------- Departments ---------------------------------------------
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  icon text not null default 'stethoscope',
  summary text,
  description text,
  services text[] not null default '{}',
  location text,
  phone text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Doctors -------------------------------------------------
-- schedule: [{ "day": 1, "start": "09:00", "end": "13:00" }]  (day 0 = Sunday)
create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text,
  department_id uuid references public.departments (id) on delete set null,
  qualifications text,
  bio text,
  languages text[] not null default '{}',
  years_experience int check (years_experience is null or years_experience >= 0),
  consultation_fee numeric(10, 2) check (consultation_fee is null or consultation_fee >= 0),
  photo_path text,
  schedule jsonb not null default '[]'::jsonb,
  accepts_bookings boolean not null default true,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists doctors_department_idx on public.doctors (department_id);

-- ---------- Services & price list -----------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  category text not null default 'General',
  department_id uuid references public.departments (id) on delete set null,
  description text,
  price numeric(10, 2) check (price is null or price >= 0),
  price_note text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- News & health articles ----------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null default 'News',
  excerpt text,
  body text,
  cover_path text,
  published_at date not null default current_date,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Careers --------------------------------------------------
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  department text,
  employment_type text not null default 'Full-time',
  location text,
  description text,
  requirements text,
  closes_on date,
  apply_email text,
  is_open boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- FAQs & testimonials -------------------------------------
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  topic text not null default 'General',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  role text,
  quote text not null,
  rating int not null default 5 check (rating between 1 and 5),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Appointments --------------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  department_id uuid references public.departments (id) on delete set null,
  doctor_id uuid references public.doctors (id) on delete set null,
  appointment_date date not null,
  appointment_time time,
  patient_name text not null check (char_length(patient_name) between 2 and 120),
  phone text not null check (char_length(phone) between 7 and 20),
  email text,
  date_of_birth date,
  gender text,
  is_new_patient boolean not null default true,
  payment_method text,
  reason text check (reason is null or char_length(reason) <= 1000),
  status appointment_status not null default 'pending',
  staff_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists appointments_date_idx on public.appointments (appointment_date);
create index if not exists appointments_doctor_idx on public.appointments (doctor_id, appointment_date);
-- One patient per doctor per slot (cancelled bookings free the slot).
create unique index if not exists appointments_slot_unique
  on public.appointments (doctor_id, appointment_date, appointment_time)
  where status not in ('cancelled', 'no_show') and doctor_id is not null and appointment_time is not null;

-- ---------- Contact messages & feedback -----------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'enquiry' check (kind in ('enquiry', 'feedback', 'complaint', 'compliment')),
  name text not null check (char_length(name) between 1 and 120),
  phone text,
  email text,
  subject text,
  body text not null check (char_length(body) between 1 and 4000),
  status message_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- updated_at triggers -------------------------------------
do $$
declare t text;
begin
  foreach t in array array['site_settings','departments','doctors','services','posts','jobs','faqs','testimonials','appointments','messages'] loop
    execute format('drop trigger if exists %I_touch on public.%I', t, t);
    execute format('create trigger %I_touch before update on public.%I for each row execute function public.touch_updated_at()', t, t);
  end loop;
end $$;

-- ---------- Public booking functions --------------------------------
-- Visitors never read the appointments table directly. They use these functions,
-- which only reveal what is needed.

-- Times already taken for a doctor on a day (no patient details).
create or replace function public.booked_slots(p_doctor uuid, p_date date)
returns setof time language sql stable security definer set search_path = public as $$
  select appointment_time from public.appointments
  where doctor_id = p_doctor and appointment_date = p_date
    and appointment_time is not null and status not in ('cancelled', 'no_show');
$$;

create or replace function public.book_appointment(
  p_department uuid, p_doctor uuid, p_date date, p_time time,
  p_name text, p_phone text, p_email text, p_dob date, p_gender text,
  p_new_patient boolean, p_payment text, p_reason text
) returns text language plpgsql security definer set search_path = public as $$
declare
  v_ref text;
  v_settings public.site_settings;
begin
  select * into v_settings from public.site_settings where id = 1;
  if not coalesce(v_settings.booking_enabled, true) then
    raise exception 'Online booking is currently closed. Please call us.';
  end if;
  if p_date < current_date or p_date > current_date + coalesce(v_settings.booking_days_ahead, 30) then
    raise exception 'Please choose a date within the booking window.';
  end if;
  if char_length(coalesce(trim(p_name), '')) < 2 then raise exception 'Please enter the patient''s full name.'; end if;
  if char_length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) < 9 then raise exception 'Please enter a valid phone number.'; end if;
  if p_doctor is not null and not exists (select 1 from public.doctors where id = p_doctor and is_active and accepts_bookings) then
    raise exception 'This doctor is not taking online bookings.';
  end if;
  if p_doctor is not null and p_time is not null and not exists (
    select 1 from public.doctors d, jsonb_array_elements(d.schedule) b
    where d.id = p_doctor and (b->>'day')::int = extract(dow from p_date)::int
      and p_time >= (b->>'start')::time and p_time < (b->>'end')::time
  ) then
    raise exception 'The doctor is not in clinic at that time. Please pick another slot.';
  end if;
  -- Simple abuse guard: at most 3 open bookings per phone number per day.
  if (select count(*) from public.appointments
      where phone = trim(p_phone) and appointment_date = p_date and status in ('pending', 'confirmed')) >= 3 then
    raise exception 'This phone number already has several bookings on that day. Please call us.';
  end if;

  loop
    v_ref := 'APT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    exit when not exists (select 1 from public.appointments where reference = v_ref);
  end loop;

  begin
    insert into public.appointments (reference, department_id, doctor_id, appointment_date, appointment_time,
      patient_name, phone, email, date_of_birth, gender, is_new_patient, payment_method, reason)
    values (v_ref, p_department, p_doctor, p_date, p_time,
      trim(p_name), trim(p_phone), nullif(trim(p_email), ''), p_dob, nullif(p_gender, ''),
      coalesce(p_new_patient, true), nullif(p_payment, ''), nullif(trim(p_reason), ''));
  exception when unique_violation then
    raise exception 'Sorry, that time was just taken. Please pick another slot.';
  end;
  return v_ref;
end $$;

-- Patients check their booking with the reference AND the phone number used.
create or replace function public.appointment_lookup(p_reference text, p_phone text)
returns table (reference text, status appointment_status, appointment_date date, appointment_time time,
               patient_name text, doctor_name text, department_name text)
language sql stable security definer set search_path = public as $$
  select a.reference, a.status, a.appointment_date, a.appointment_time,
         split_part(a.patient_name, ' ', 1), d.name, dep.name
  from public.appointments a
  left join public.doctors d on d.id = a.doctor_id
  left join public.departments dep on dep.id = a.department_id
  where a.reference = upper(trim(p_reference))
    and char_length(regexp_replace(p_phone, '\D', '', 'g')) >= 9
    and regexp_replace(a.phone, '\D', '', 'g') like '%' || right(regexp_replace(p_phone, '\D', '', 'g'), 9);
$$;

-- Patients may cancel their own pending/confirmed booking.
create or replace function public.cancel_appointment(p_reference text, p_phone text)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.appointments set status = 'cancelled'
  where reference = upper(trim(p_reference))
    and char_length(regexp_replace(p_phone, '\D', '', 'g')) >= 9
    and regexp_replace(phone, '\D', '', 'g') like '%' || right(regexp_replace(p_phone, '\D', '', 'g'), 9)
    and status in ('pending', 'confirmed')
    and appointment_date >= current_date;
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke all on function public.booked_slots(uuid, date) from public;
revoke all on function public.book_appointment(uuid, uuid, date, time, text, text, text, date, text, boolean, text, text) from public;
revoke all on function public.appointment_lookup(text, text) from public;
revoke all on function public.cancel_appointment(text, text) from public;
grant execute on function public.booked_slots(uuid, date) to anon, authenticated;
grant execute on function public.book_appointment(uuid, uuid, date, time, text, text, text, date, text, boolean, text, text) to anon, authenticated;
grant execute on function public.appointment_lookup(text, text) to anon, authenticated;
grant execute on function public.cancel_appointment(text, text) to anon, authenticated;

-- ---------- Row Level Security --------------------------------------
alter table public.admins enable row level security;
alter table public.site_settings enable row level security;
alter table public.departments enable row level security;
alter table public.doctors enable row level security;
alter table public.services enable row level security;
alter table public.posts enable row level security;
alter table public.jobs enable row level security;
alter table public.faqs enable row level security;
alter table public.testimonials enable row level security;
alter table public.appointments enable row level security;
alter table public.messages enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select to authenticated using (user_id = auth.uid());

drop policy if exists "settings public read" on public.site_settings;
create policy "settings public read" on public.site_settings for select using (true);
drop policy if exists "settings admin write" on public.site_settings;
create policy "settings admin write" on public.site_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Content tables: the public sees what is switched on, admins see and change everything.
do $$
declare
  t text;
  flag text;
begin
  for t, flag in select * from (values
      ('departments', 'is_active'), ('doctors', 'is_active'), ('services', 'is_active'),
      ('posts', 'is_published'), ('jobs', 'is_open'), ('faqs', 'is_active'), ('testimonials', 'is_active')) v(t, flag)
  loop
    execute format('drop policy if exists "%s public read" on public.%I', t, t);
    execute format('create policy "%s public read" on public.%I for select using (%I or public.is_admin())', t, t, flag);
    execute format('drop policy if exists "%s admin write" on public.%I', t, t);
    execute format('create policy "%s admin write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t, t);
  end loop;
end $$;

-- Appointments: only staff can read or change them (patients use the functions above).
drop policy if exists "appointments admin all" on public.appointments;
create policy "appointments admin all" on public.appointments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Messages: anyone can send one; only staff can read them.
drop policy if exists "messages public insert" on public.messages;
create policy "messages public insert" on public.messages
  for insert to anon, authenticated with check (status = 'new');
drop policy if exists "messages admin all" on public.messages;
create policy "messages admin all" on public.messages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.site_settings, public.departments, public.doctors, public.services,
  public.posts, public.jobs, public.faqs, public.testimonials to anon, authenticated;
grant insert, update, delete on public.departments, public.doctors, public.services,
  public.posts, public.jobs, public.faqs, public.testimonials to authenticated;
grant update on public.site_settings to authenticated;
grant select, insert, update, delete on public.appointments, public.messages to authenticated;
grant insert on public.messages to anon;
grant select on public.admins to authenticated;

-- ---------- Storage: doctor photos & article covers ------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "site images public read" on storage.objects;
create policy "site images public read" on storage.objects for select using (bucket_id = 'site-images');
drop policy if exists "site images admin insert" on storage.objects;
create policy "site images admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'site-images' and public.is_admin());
drop policy if exists "site images admin update" on storage.objects;
create policy "site images admin update" on storage.objects
  for update to authenticated using (bucket_id = 'site-images' and public.is_admin());
drop policy if exists "site images admin delete" on storage.objects;
create policy "site images admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'site-images' and public.is_admin());

-- ---------- Make yourself an administrator --------------------------
-- 1. Supabase → Authentication → Users → "Add user" (email + strong password).
-- 2. Then run (replace the email):
--    insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
