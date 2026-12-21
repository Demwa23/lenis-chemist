# Hospital website

A full-featured hospital website with online appointment booking and a staff portal.
Built with React + TypeScript + Tailwind CSS, Supabase (database, login, photo storage) and GitHub Pages.

## What's included

**Public website**
- Home page with emergency banner, quick actions, departments, featured doctors, testimonials, insurers and news
- Departments (12 sample departments) with services, location, doctors and prices
- Find a doctor: search and filter, clinic days, profiles with qualifications, languages and fees
- **Online booking**: choose department and doctor, see real free time slots, enter patient details, get a reference number, add to calendar
- **Check / cancel my appointment** with reference + phone number
- Services & price list (searchable, grouped by category)
- Emergency & ambulance page
- Patients & visitors: opening and visiting hours, insurance, admission checklist, FAQs
- News & health tips, Careers, About, Contact (enquiry / feedback / complaint form + map), Privacy notice
- Mobile-first: sticky Book / WhatsApp bar on phones, click-to-call everywhere

**Staff portal (`/admin`)**
- Overview: today's appointments, pending confirmations, new messages
- Appointments: day / week / month view, filter, confirm / mark seen / no-show / cancel, private notes,
  one-tap WhatsApp confirmation to the patient, print and CSV export
- Messages inbox with archive
- Editors for doctors (photo upload, clinic hours), departments, services & prices, news, careers, FAQs, testimonials
- Hospital details: name, contacts, hours, insurers, key numbers, announcement banner, booking rules

## Security
Visitors can read only published content. They never read the appointments table: booking, slot checks,
lookup and cancellation go through database functions that reveal only what is needed. Only users listed
in `public.admins` can see patients' details or change anything. See `supabase/schema.sql`.

## Setup

1. **Supabase**: create a project → SQL Editor → run `supabase/schema.sql`, then (optional sample content) `supabase/seed.sql`.
2. **Staff login**: Authentication → Users → Add user. Then run:
   `insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';`
3. **GitHub**: Settings → Secrets and variables → Actions → add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
   (Supabase → Project Settings → API; the publishable/anon key, never the service role key).
4. Settings → Pages → Source: **GitHub Actions**. Every push to `main` deploys.
5. Sign in at `/admin` and update **Hospital details** with the real name, phones and address.

Without the two secrets the site runs in preview mode with sample content (bookings are kept in the browser only).

## Local development
```bash
npm install
cp .env.example .env.local   # add your Supabase URL and key
npm run dev
```
`node scripts/generate-seed.ts > supabase/seed.sql` regenerates the sample data from `src/lib/demoData.ts`.
