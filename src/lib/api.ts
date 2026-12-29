import {
  demoDepartments, demoDoctors, demoFaqs, demoJobs, demoPosts, demoServices, demoSettings, demoTestimonials,
} from './demoData'
import { IMAGE_BUCKET, isSupabaseConfigured, requireSupabase, supabase } from './supabase'
import type {
  Appointment, AppointmentLookup, AppointmentStatus, BookingInput, Department, Doctor, Faq, Job, Message,
  MessageKind, Post, Service, SiteSettings, Testimonial,
} from './types'

function fail(error: { message: string } | null, fallback: string): never {
  throw new Error(error?.message ? `${fallback} (${error.message})` : fallback)
}

const num = (v: unknown) => (v == null ? null : Number(v))

function normaliseDoctor(d: Doctor): Doctor {
  return {
    ...d,
    consultation_fee: num(d.consultation_fee),
    schedule: Array.isArray(d.schedule) ? d.schedule : [],
    languages: d.languages ?? [],
  }
}

/* ------------------------------ Public reads ------------------------------ */

export async function fetchSettings(): Promise<SiteSettings> {
  if (!supabase) return demoSettings
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
  if (error) fail(error, 'Could not load hospital details')
  const s = { ...demoSettings, ...(data ?? {}) } as SiteSettings
  return {
    ...s,
    // Older rows (from the pharmacy site) store { days, hours } instead of { label, hours }.
    opening_hours: (s.opening_hours ?? []).map((h) => ({ label: h.label ?? (h as unknown as { days?: string }).days ?? '', hours: h.hours })),
    visiting_hours: s.visiting_hours ?? [],
    insurers: s.insurers ?? [],
    insurer_logos: s.insurer_logos ?? {},
    stats: s.stats ?? [],
  }
}

export async function fetchDepartments(): Promise<Department[]> {
  if (!supabase) return demoDepartments
  const { data, error } = await supabase.from('departments').select('*').eq('is_active', true).order('sort_order').order('name')
  if (error) fail(error, 'Could not load departments')
  return data as Department[]
}

const DOCTOR_SELECT = '*, department:departments(id,name,slug)'

export async function fetchDoctors(): Promise<Doctor[]> {
  if (!supabase) return demoDoctors
  const { data, error } = await supabase.from('doctors').select(DOCTOR_SELECT).eq('is_active', true).order('sort_order').order('name')
  if (error) fail(error, 'Could not load doctors')
  return (data as Doctor[]).map(normaliseDoctor)
}

export async function fetchDoctorBySlug(slug: string): Promise<Doctor | null> {
  if (!supabase) return demoDoctors.find((d) => d.slug === slug) ?? null
  const { data, error } = await supabase.from('doctors').select(DOCTOR_SELECT).eq('slug', slug).eq('is_active', true).maybeSingle()
  if (error) fail(error, 'Could not load this doctor')
  return data ? normaliseDoctor(data as Doctor) : null
}

export async function fetchServices(): Promise<Service[]> {
  if (!supabase) return demoServices
  const { data, error } = await supabase.from('services').select('*').eq('is_active', true).order('sort_order').order('name')
  if (error) fail(error, 'Could not load services')
  return (data as Service[]).map((s) => ({ ...s, price: num(s.price) }))
}

export async function fetchPosts(): Promise<Post[]> {
  if (!supabase) return demoPosts
  const { data, error } = await supabase.from('posts').select('*').eq('is_published', true).order('published_at', { ascending: false })
  if (error) fail(error, 'Could not load news')
  return data as Post[]
}

export async function fetchPostBySlug(slug: string): Promise<Post | null> {
  if (!supabase) return demoPosts.find((p) => p.slug === slug) ?? null
  const { data, error } = await supabase.from('posts').select('*').eq('slug', slug).eq('is_published', true).maybeSingle()
  if (error) fail(error, 'Could not load this article')
  return data as Post | null
}

export async function fetchJobs(): Promise<Job[]> {
  if (!supabase) return demoJobs
  const { data, error } = await supabase.from('jobs').select('*').eq('is_open', true).order('created_at', { ascending: false })
  if (error) fail(error, 'Could not load vacancies')
  return data as Job[]
}

export async function fetchFaqs(): Promise<Faq[]> {
  if (!supabase) return demoFaqs
  const { data, error } = await supabase.from('faqs').select('*').eq('is_active', true).order('sort_order')
  if (error) fail(error, 'Could not load FAQs')
  return data as Faq[]
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  if (!supabase) return demoTestimonials
  const { data, error } = await supabase.from('testimonials').select('*').eq('is_active', true).order('sort_order')
  if (error) fail(error, 'Could not load testimonials')
  return data as Testimonial[]
}

/* ------------------------------ Booking ---------------------------------- */

// Preview mode (no database): bookings are kept in this browser only.
const DEMO_KEY = 'hospital-demo-bookings'
type DemoBooking = AppointmentLookup & { phone: string; doctor_id: string | null }
const demoBookings = (): DemoBooking[] => JSON.parse(localStorage.getItem(DEMO_KEY) ?? '[]')
const saveDemoBookings = (b: DemoBooking[]) => localStorage.setItem(DEMO_KEY, JSON.stringify(b))
const digits = (p: string) => p.replace(/\D/g, '').slice(-9)

export async function fetchBookedSlots(doctorId: string, date: string): Promise<string[]> {
  if (!supabase) {
    return demoBookings()
      .filter((b) => b.doctor_id === doctorId && b.appointment_date === date && b.status !== 'cancelled' && b.appointment_time)
      .map((b) => b.appointment_time!)
  }
  const { data, error } = await supabase.rpc('booked_slots', { p_doctor: doctorId, p_date: date })
  if (error) fail(error, 'Could not check available times')
  return ((data ?? []) as (string | { booked_slots: string })[]).map((r) => (typeof r === 'string' ? r : r.booked_slots))
}

export async function bookAppointment(b: BookingInput): Promise<string> {
  if (!supabase) {
    const reference = 'APT-' + Math.random().toString(36).slice(2, 8).toUpperCase()
    const doctor = demoDoctors.find((d) => d.id === b.doctor_id)
    const department = demoDepartments.find((d) => d.id === b.department_id)
    saveDemoBookings([
      ...demoBookings(),
      {
        reference, status: 'pending', appointment_date: b.date, appointment_time: b.time, patient_name: b.name.split(' ')[0]!,
        doctor_name: doctor?.name ?? null, department_name: department?.name ?? null, phone: b.phone, doctor_id: b.doctor_id,
      },
    ])
    return reference
  }
  const { data, error } = await supabase.rpc('book_appointment', {
    p_department: b.department_id, p_doctor: b.doctor_id, p_date: b.date, p_time: b.time,
    p_name: b.name, p_phone: b.phone, p_email: b.email, p_dob: b.dob || null, p_gender: b.gender,
    p_new_patient: b.new_patient, p_payment: b.payment, p_reason: b.reason,
  })
  if (error) throw new Error(error.message || 'Could not book the appointment')
  return data as string
}

export async function lookupAppointment(reference: string, phone: string): Promise<AppointmentLookup | null> {
  if (!supabase) {
    return demoBookings().find((b) => b.reference === reference.trim().toUpperCase() && digits(b.phone) === digits(phone)) ?? null
  }
  const { data, error } = await supabase.rpc('appointment_lookup', { p_reference: reference, p_phone: phone })
  if (error) fail(error, 'Could not look up the appointment')
  return ((data ?? []) as AppointmentLookup[])[0] ?? null
}

export async function cancelAppointment(reference: string, phone: string): Promise<boolean> {
  if (!supabase) {
    const all = demoBookings()
    const hit = all.find((b) => b.reference === reference.trim().toUpperCase() && digits(b.phone) === digits(phone))
    if (!hit) return false
    hit.status = 'cancelled'
    saveDemoBookings(all)
    return true
  }
  const { data, error } = await supabase.rpc('cancel_appointment', { p_reference: reference, p_phone: phone })
  if (error) fail(error, 'Could not cancel the appointment')
  return data === true
}

export async function sendMessage(m: { kind: MessageKind; name: string; phone: string; email: string; subject: string; body: string }): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.from('messages').insert({
    kind: m.kind, name: m.name.trim(), phone: m.phone.trim() || null, email: m.email.trim() || null,
    subject: m.subject.trim() || null, body: m.body.trim(),
  })
  if (error) fail(error, 'Could not send your message')
}

/* ------------------------------ Admin: generic content ------------------- */

export type ContentTable = 'departments' | 'doctors' | 'services' | 'posts' | 'jobs' | 'faqs' | 'testimonials'

export async function listRows<T>(table: ContentTable, order: string): Promise<T[]> {
  const { data, error } = await requireSupabase().from(table).select('*').order(order, { ascending: order !== 'published_at' && order !== 'created_at' })
  if (error) fail(error, 'Could not load items')
  return data as T[]
}

export async function saveRow(table: ContentTable, values: Record<string, unknown>, id?: string): Promise<void> {
  const sb = requireSupabase()
  const { error } = id ? await sb.from(table).update(values).eq('id', id) : await sb.from(table).insert(values)
  if (error) {
    if (error.code === '23505') throw new Error('Another item already uses this web address (slug). Please change it.')
    fail(error, 'Could not save')
  }
}

export async function deleteRow(table: ContentTable, id: string): Promise<void> {
  const { error } = await requireSupabase().from(table).delete().eq('id', id)
  if (error) fail(error, 'Could not delete')
}

/** Resize + compress on the device before upload so phone photos load fast. */
export async function compressImage(file: File, maxSize = 1400, quality = 0.85): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error(`${file.name} is not an image file.`)
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error(`${file.name} could not be read. Try a JPG, PNG or WebP photo.`)
  }
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const webp = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', quality))
  if (webp && webp.type === 'image/webp') return webp
  const jpeg = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', quality))
  if (!jpeg) throw new Error(`${file.name} could not be processed.`)
  return jpeg
}

const extFor: Record<string, string> = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' }

/** Logos keep their original PNG/WebP file (and transparency) when it is small enough. */
export async function uploadImage(folder: string, file: File, opts: { keepSmallOriginal?: boolean; maxSize?: number } = {}): Promise<string> {
  const sb = requireSupabase()
  const keep = opts.keepSmallOriginal && (file.type === 'image/png' || file.type === 'image/webp') && file.size <= 1_000_000
  const blob: Blob = keep ? file : await compressImage(file, opts.maxSize)
  const path = `${folder}/${crypto.randomUUID()}.${extFor[blob.type] ?? 'jpg'}`
  const { error } = await sb.storage.from(IMAGE_BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (error) fail(error, `Upload failed for ${file.name}`)
  return path
}

export async function removeImage(path: string | null | undefined): Promise<void> {
  if (!path || /^(https?:|data:)/.test(path)) return
  await requireSupabase().storage.from(IMAGE_BUCKET).remove([path])
}

/* ------------------------------ Admin: appointments & messages ----------- */

export async function fetchAppointments(from: string, to: string): Promise<Appointment[]> {
  const { data, error } = await requireSupabase()
    .from('appointments')
    .select('*, doctor:doctors(name), department:departments(name)')
    .gte('appointment_date', from)
    .lte('appointment_date', to)
    .order('appointment_date')
    .order('appointment_time', { nullsFirst: true })
  if (error) fail(error, 'Could not load appointments')
  return data as Appointment[]
}

export async function updateAppointment(id: string, fields: { status?: AppointmentStatus; staff_notes?: string | null }): Promise<void> {
  const { error } = await requireSupabase().from('appointments').update(fields).eq('id', id)
  if (error) fail(error, 'Could not update the appointment')
}

export async function fetchMessages(): Promise<Message[]> {
  const { data, error } = await requireSupabase().from('messages').select('*').order('created_at', { ascending: false }).limit(500)
  if (error) fail(error, 'Could not load messages')
  return data as Message[]
}

export async function updateMessage(id: string, status: Message['status']): Promise<void> {
  const { error } = await requireSupabase().from('messages').update({ status }).eq('id', id)
  if (error) fail(error, 'Could not update the message')
}

export async function deleteMessage(id: string): Promise<void> {
  const { error } = await requireSupabase().from('messages').delete().eq('id', id)
  if (error) fail(error, 'Could not delete the message')
}

export async function fetchDashboardCounts(today: string) {
  const sb = requireSupabase()
  const count = async (q: PromiseLike<{ count: number | null; error: { message: string } | null }>) => {
    const { count, error } = await q
    if (error) fail(error, 'Could not load dashboard')
    return count ?? 0
  }
  const [todayCount, pending, newMessages, doctors, departments] = await Promise.all([
    count(sb.from('appointments').select('id', { count: 'exact', head: true }).eq('appointment_date', today).not('status', 'in', '(cancelled,no_show)')),
    count(sb.from('appointments').select('id', { count: 'exact', head: true }).eq('status', 'pending').gte('appointment_date', today)),
    count(sb.from('messages').select('id', { count: 'exact', head: true }).eq('status', 'new')),
    count(sb.from('doctors').select('id', { count: 'exact', head: true }).eq('is_active', true)),
    count(sb.from('departments').select('id', { count: 'exact', head: true }).eq('is_active', true)),
  ])
  return { todayCount, pending, newMessages, doctors, departments }
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  const { error } = await requireSupabase().from('site_settings').update(settings).eq('id', 1)
  if (error) fail(error, 'Could not save hospital details')
}

export { isSupabaseConfigured }
