# Setting up the website for another pharmacy

Every pharmacy gets **its own copy of this repository** and **its own Supabase project**. Their products, photos, staff accounts and contact details stay completely separate. No coding is needed: you edit one settings file in the browser.

Allow about 20 minutes per pharmacy.

---

## One-time: make this repository a template

On GitHub, open this repository → **Settings → General** → tick **Template repository**.

## 1. Copy the website

1. On the repository's main page click **Use this template → Create a new repository**.
2. Name it after the pharmacy (for example `afya-plus`) and choose **Public**. Free GitHub Pages needs a public repository.
3. The site address will be `https://<github-username>.github.io/<repository-name>/`.

## 2. Set the name and colour

In the new repository, open **`brand.config.json`**, click the ✏️ pencil, edit the values and click **Commit changes**:

```json
{
  "name": "Afya Plus Pharmacy",
  "tagline": "Health care for the whole family",
  "description": "Afya Plus Pharmacy in Mombasa. Browse our range and enquire with our pharmacists by phone or WhatsApp.",
  "color": "#1d4e89"
}
```

| Field | Used for |
|---|---|
| `name` | Logo text, browser tab, page titles |
| `tagline` | Footer and browser tab |
| `description` | Search engines and link previews |
| `color` | The brand colour as a hex code. Every shade on the site is generated from it. |

You can pick a colour code at [htmlcolorcodes.com](https://htmlcolorcodes.com/color-picker/). Very light colours are darkened automatically so that text stays readable. The pharmacy can also change the name and colour later in the dashboard.

## 3. Create the pharmacy's database

1. Create a new project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query**: paste all of `supabase/schema.sql` → **Run**.
3. Optional: run `supabase/seed.sql` for starter categories and sample products. Change `My Pharmacy` in it to the real name first, or rename it later in the dashboard.
4. **Authentication → Sign In / Providers**: turn off **Allow new users to sign up**.
5. **Authentication → Users → Add user**: enter the owner's email and a strong password, and tick *Auto confirm user*.
6. Make that person an administrator (SQL Editor):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'owner@example.com';
   ```
7. **Project Settings → API Keys**: copy the **Project URL** and the **publishable** (or *anon public*) key. Never use the *secret* or *service_role* key.

> Supabase's free plan allows a limited number of active projects per account and pauses projects that have been inactive for a while. For several pharmacies, use a separate Supabase organisation per pharmacy, or a paid plan. Check [supabase.com/pricing](https://supabase.com/pricing) for current limits.

## 4. Connect and publish

In the new GitHub repository:

1. **Settings → Secrets and variables → Actions → New repository secret**
   - `VITE_SUPABASE_URL`: the Project URL
   - `VITE_SUPABASE_ANON_KEY`: the publishable / anon key
2. **Settings → Pages → Source: GitHub Actions**
3. **Actions → Deploy to GitHub Pages → Run workflow**

After about 2 minutes the site is live.

## 5. Hand over to the pharmacy

1. Sign in at `https://<github-username>.github.io/<repository-name>/admin`.
2. **Pharmacy details**: enter the phone number, WhatsApp number, email, address, Google Maps link and opening hours. The WhatsApp and call buttons appear once these are filled in.
3. Add categories and products.

---

## Updating an existing site that was set up before brand colours existed

Run `supabase/migrations/002_brand_color.sql` once in that project's SQL Editor. This turns on the colour picker under **Pharmacy details**. Nothing else changes.

## Getting improvements into copies

Copies made from a template don't update automatically. To bring a later improvement into a pharmacy's copy, apply the same change there (or ask a developer to merge it), but keep that pharmacy's own `brand.config.json`.
