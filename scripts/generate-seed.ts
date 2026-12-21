// Regenerates supabase/seed.sql from the sample content in src/lib/demoData.ts.
// Run with: node scripts/generate-seed.ts > supabase/seed.sql
import * as demo from '../src/lib/demoData.ts'

const q = (v: unknown): string => {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'boolean' || typeof v === 'number') return String(v)
  if (Array.isArray(v) && v.every((x) => typeof x === 'string')) return v.length ? `array[${v.map(q).join(', ')}]::text[]` : `'{}'::text[]`
  if (typeof v === 'object') return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
  return `'${String(v).replace(/'/g, "''")}'`
}

function insert(table: string, rows: Record<string, unknown>[], cols: string[]) {
  const values = rows.map((r) => `  (${cols.map((c) => q(r[c])).join(', ')})`).join(',\n')
  return `insert into public.${table} (${cols.join(', ')}) values\n${values}\non conflict (id) do nothing;\n`
}

const s = demo.demoSettings
const settingsCols = Object.keys(s)
const out = [
  '-- Sample content for a new hospital website. Run AFTER schema.sql.',
  '-- Safe to re-run: existing rows are left alone. Edit everything later in the staff portal.',
  '',
  `update public.site_settings set ${settingsCols.map((c) => `${c} = ${q((s as unknown as Record<string, unknown>)[c])}`).join(',\n  ')}\nwhere id = 1;\n`,
  insert('departments', demo.demoDepartments as never, ['id', 'name', 'slug', 'icon', 'summary', 'description', 'services', 'location', 'phone', 'sort_order', 'is_active']),
  insert('doctors', demo.demoDoctors as never, ['id', 'name', 'slug', 'title', 'department_id', 'qualifications', 'bio', 'languages', 'years_experience', 'consultation_fee', 'photo_path', 'schedule', 'accepts_bookings', 'is_featured', 'is_active', 'sort_order']),
  insert('services', demo.demoServices as never, ['id', 'name', 'category', 'department_id', 'description', 'price', 'price_note', 'sort_order', 'is_active']),
  insert('posts', demo.demoPosts as never, ['id', 'title', 'slug', 'category', 'excerpt', 'body', 'cover_path', 'published_at', 'is_published']),
  insert('jobs', demo.demoJobs as never, ['id', 'title', 'department', 'employment_type', 'location', 'description', 'requirements', 'closes_on', 'apply_email', 'is_open']),
  insert('faqs', demo.demoFaqs as never, ['id', 'question', 'answer', 'topic', 'sort_order', 'is_active']),
  insert('testimonials', demo.demoTestimonials as never, ['id', 'author', 'role', 'quote', 'rating', 'is_active', 'sort_order']),
]
console.log(out.join('\n'))
