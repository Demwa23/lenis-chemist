export interface LabelledHours { label: string; hours: string }
export interface Stat { value: string; label: string }

export interface SiteSettings {
  hospital_name: string
  tagline: string | null
  phone: string | null
  emergency_phone: string | null
  ambulance_phone: string | null
  whatsapp: string | null
  email: string | null
  address: string | null
  maps_url: string | null
  maps_embed_query: string | null
  opening_hours: LabelledHours[]
  visiting_hours: LabelledHours[]
  insurers: string[]
  /** Insurer name → uploaded logo path. Insurers without a logo show their name. */
  insurer_logos: Record<string, string>
  stats: Stat[]
  about: string | null
  mission: string | null
  vision: string | null
  licence: string | null
  slot_minutes: number
  booking_days_ahead: number
  booking_enabled: boolean
  announcement: string | null
  /** Uploaded logo in the site-images bucket; null = built-in logo. */
  logo_path: string | null
  /** The uploaded logo already shows the hospital name, so don't print it beside the logo. */
  logo_has_name: boolean
}

export interface Department {
  id: string
  name: string
  slug: string
  icon: string
  summary: string | null
  description: string | null
  services: string[]
  location: string | null
  phone: string | null
  sort_order: number
  is_active: boolean
}

/** day: 0 = Sunday … 6 = Saturday; times are "HH:MM" (24h). */
export interface ScheduleBlock { day: number; start: string; end: string }

export interface Doctor {
  id: string
  name: string
  slug: string
  title: string | null
  department_id: string | null
  qualifications: string | null
  bio: string | null
  languages: string[]
  years_experience: number | null
  consultation_fee: number | null
  photo_path: string | null
  schedule: ScheduleBlock[]
  accepts_bookings: boolean
  is_featured: boolean
  is_active: boolean
  sort_order: number
  department?: Pick<Department, 'id' | 'name' | 'slug'> | null
}

export interface Service {
  id: string
  name: string
  category: string
  department_id: string | null
  description: string | null
  price: number | null
  price_note: string | null
  sort_order: number
  is_active: boolean
}

export interface Post {
  id: string
  title: string
  slug: string
  category: string
  excerpt: string | null
  body: string | null
  cover_path: string | null
  published_at: string
  is_published: boolean
}

export interface Job {
  id: string
  title: string
  department: string | null
  employment_type: string
  location: string | null
  description: string | null
  requirements: string | null
  closes_on: string | null
  apply_email: string | null
  is_open: boolean
}

export interface Faq { id: string; question: string; answer: string; topic: string; sort_order: number; is_active: boolean }
export interface Testimonial { id: string; author: string; role: string | null; quote: string; rating: number; is_active: boolean; sort_order: number }

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'

export interface Appointment {
  id: string
  reference: string
  department_id: string | null
  doctor_id: string | null
  appointment_date: string
  appointment_time: string | null
  patient_name: string
  phone: string
  email: string | null
  date_of_birth: string | null
  gender: string | null
  is_new_patient: boolean
  payment_method: string | null
  reason: string | null
  status: AppointmentStatus
  staff_notes: string | null
  created_at: string
  doctor?: { name: string } | null
  department?: { name: string } | null
}

export interface BookingInput {
  department_id: string | null
  doctor_id: string | null
  date: string
  time: string | null
  name: string
  phone: string
  email: string
  dob: string
  gender: string
  new_patient: boolean
  payment: string
  reason: string
}

export interface AppointmentLookup {
  reference: string
  status: AppointmentStatus
  appointment_date: string
  appointment_time: string | null
  patient_name: string
  doctor_name: string | null
  department_name: string | null
}

export type MessageKind = 'enquiry' | 'feedback' | 'complaint' | 'compliment'
export interface Message {
  id: string
  kind: MessageKind
  name: string
  phone: string | null
  email: string | null
  subject: string | null
  body: string
  status: 'new' | 'read' | 'archived'
  created_at: string
}
