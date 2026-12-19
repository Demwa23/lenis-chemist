# Pharmacy product showcase (Lenis Chemist)

A responsive product showcase for a Kenyan pharmacy, reusable for any number of pharmacies. **Setting up a new pharmacy? Follow [NEW-PHARMACY.md](NEW-PHARMACY.md).**

The pharmacy name, tagline and brand colour come from [`brand.config.json`](brand.config.json) and can also be changed in the dashboard. Customers browse products and enquire by phone or WhatsApp. **There is no cart, checkout or online payment.** Staff manage everything from a private dashboard at `/admin` – no coding needed.

**Stack:** React 19 · TypeScript · Tailwind CSS 4 · Lucide icons · Supabase (database, auth, storage) · GitHub Pages · GitHub Actions

---

## What's included

**Public website**
- Home, product catalogue, product details, categories, about, contact, privacy policy, friendly 404
- Live search, category filter, medicine-type and stock filters, sorting (featured, newest, name, price)
- Product photo gallery, specifications, availability and prescription classification
- WhatsApp and call enquiry buttons with the product name pre-filled; sticky enquiry bar on mobile
- Prescription-only medicines show restrictions and pharmacist guidance instead of purchase instructions
- Contact page with phone, WhatsApp, email, Google Map, directions link, opening hours and a general-enquiry form that opens WhatsApp or email (nothing is stored)
- Loading skeletons, empty states and error states with retry

**Admin dashboard (`/admin`)**
- Secure email + password sign-in; only users listed in the `admins` table get in
- Add / edit products, prices, availability, specifications, classification
- Upload several photos at once from phone camera, gallery or desktop (drag & drop), preview them, reorder them and choose the main photo. Photos are resized and compressed on the device before upload
- Feature products on the homepage, hide, archive, restore and permanently delete
- Create, edit, reorder, hide and delete categories
- Edit pharmacy name, brand colour, phone, WhatsApp, email, address, map link and opening hours
- Changes appear on the public site immediately

**Security**
- Only the public *anon* key is used in the browser; the *service_role* key is never needed
- Row Level Security on every table: the public can read only published products, active categories and settings; only admins can write
- Storage bucket is publicly readable (product photos) but only admins can upload, replace or delete
- No prescription or patient data is collected or stored anywhere

---

## 1. Set up Supabase (about 10 minutes)

1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query**: paste all of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
3. Optional: run [`supabase/seed.sql`](supabase/seed.sql) for starter categories, sample products and placeholder contact details (edit them later in the dashboard).
4. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up". (Even if someone signs up, they cannot change anything – but this keeps the user list clean.)
5. **Authentication → Users → Add user → Create new user**: enter the owner's email and a strong password, tick *Auto confirm user*.
6. Back in the SQL Editor, make that user an administrator:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'owner@example.com';
   ```
7. **Project Settings → API**: copy the **Project URL** and the **anon public** key.

## 2. Publish on GitHub Pages

1. Create a GitHub repository (e.g. `lenis-chemist`) and push this folder to the `main` branch.
   GitHub Pages on a free account requires a **public** repository.
2. **Settings → Secrets and variables → Actions → New repository secret**, add:
   - `VITE_SUPABASE_URL` – the Project URL
   - `VITE_SUPABASE_ANON_KEY` – the anon public key
3. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Push to `main` (or run the workflow from the **Actions** tab). The site will be live at
   `https://<your-username>.github.io/<repository-name>/` – the workflow sets the correct base path automatically, so links, images and deep links such as `/products/paracetamol-500mg-tablets` all work.
5. Sign in to the dashboard at `https://<your-username>.github.io/<repository-name>/admin`.

**Custom domain:** add it under Settings → Pages. The workflow picks up the new base path (`/`) automatically.

## 3. Local development

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL and anon key
npm run dev
```

Without `.env.local` the site runs in **preview mode** with sample products, so the design can be reviewed before Supabase is connected. The dashboard shows setup instructions in that mode.

---

## Day-to-day use (for the pharmacy)

| Task | Where |
|---|---|
| Add a product with photos | Dashboard → Products → **Add product** |
| Change a price | Open the product → *Price & availability* → Save |
| Mark out of stock | Products list → availability drop-down (saves instantly) |
| Feature on homepage | Products list → ☆ star, or the toggle inside the product |
| Hide temporarily | Products list → 👁 icon, or *Visibility → Hidden* |
| Archive / delete | Archive icon; archived products can be restored or permanently deleted |
| Change phone, WhatsApp, hours | Dashboard → **Pharmacy details** |

**Content guidance:** use only factual information from the packaging or manufacturer. Do not add treatment claims or dosing advice. Mark prescription-only medicines as *Prescription only* – the site then shows the restriction notice and pharmacist guidance automatically.

## Project structure

```
src/
  pages/        public pages
  admin/        dashboard (loaded only when visiting /admin)
  components/   shared UI (header, footer, product card, badges, states)
  hooks/        data loading, auth and settings context
  lib/          Supabase client, data access, formatting, preview data
supabase/       schema.sql (tables, RLS, storage policies) and seed.sql
.github/workflows/deploy.yml   build + deploy to GitHub Pages
```
