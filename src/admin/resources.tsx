import { Spinner } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { listRows } from '../lib/api'
import { formatDate, formatPrice } from '../lib/format'
import type { Department } from '../lib/types'
import ResourceAdmin, { type ResourceConfig } from './ResourceAdmin'

function useDepartmentOptions() {
  const { data, loading } = useAsync(() => listRows<Department>('departments', 'sort_order'))
  return { loading, options: (data ?? []).map((d) => ({ value: d.id, label: d.name })), names: new Map((data ?? []).map((d) => [d.id, d.name])) }
}

const Loading = () => <div className="py-16 text-center text-brand-700"><Spinner className="mx-auto h-7 w-7" /></div>

export function DoctorsAdmin() {
  const deps = useDepartmentOptions()
  if (deps.loading) return <Loading />
  const config: ResourceConfig = {
    table: 'doctors', title: 'Doctors', singular: 'Doctor', order: 'sort_order',
    description: 'Profiles, clinic hours and online booking for each doctor.',
    searchKeys: ['name', 'title'], activeKey: 'is_active',
    primary: (r) => String(r.name),
    secondary: (r) => [r.title, deps.names.get(String(r.department_id))].filter(Boolean).join(' · '),
    defaults: { schedule: [], languages: ['English', 'Swahili'], accepts_bookings: true, is_active: true, is_featured: false, sort_order: 0 },
    fields: [
      { key: 'photo_path', label: 'Photo', type: 'image', folder: 'doctors' },
      { key: 'name', label: 'Full name', type: 'text', required: true, help: 'Include the title, e.g. “Dr. Jane Achieng”.' },
      { key: 'slug', label: 'Web address', type: 'slug', from: 'name' },
      { key: 'title', label: 'Job title', type: 'text', help: 'e.g. Consultant Paediatrician' },
      { key: 'department_id', label: 'Department', type: 'select', options: deps.options, allowEmpty: 'No department' },
      { key: 'qualifications', label: 'Qualifications', type: 'text' },
      { key: 'bio', label: 'Biography', type: 'textarea', rows: 5 },
      { key: 'years_experience', label: 'Years of experience', type: 'number' },
      { key: 'consultation_fee', label: 'Consultation fee', type: 'money' },
      { key: 'languages', label: 'Languages', type: 'list' },
      { key: 'schedule', label: 'Clinic hours', type: 'schedule' },
      { key: 'accepts_bookings', label: 'Accept online bookings', type: 'toggle' },
      { key: 'is_featured', label: 'Feature on the home page', type: 'toggle' },
      { key: 'is_active', label: 'Show on the website', type: 'toggle' },
      { key: 'sort_order', label: 'Sort order', type: 'number', help: 'Lower numbers appear first.' },
    ],
  }
  return <ResourceAdmin config={config} />
}

export function DepartmentsAdmin() {
  return <ResourceAdmin config={{
    table: 'departments', title: 'Departments', singular: 'Department', order: 'sort_order',
    description: 'The departments and clinics shown on the website.',
    searchKeys: ['name', 'summary'], activeKey: 'is_active',
    primary: (r) => String(r.name), secondary: (r) => String(r.summary ?? ''),
    defaults: { icon: 'stethoscope', services: [], is_active: true, sort_order: 0 },
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'slug', label: 'Web address', type: 'slug', from: 'name' },
      { key: 'icon', label: 'Icon', type: 'icon' },
      { key: 'summary', label: 'Short summary', type: 'text', help: 'One sentence shown on cards.' },
      { key: 'description', label: 'Full description', type: 'textarea', rows: 5 },
      { key: 'services', label: 'Services offered', type: 'list' },
      { key: 'location', label: 'Location in the hospital', type: 'text', help: 'e.g. Ground floor, Block A' },
      { key: 'phone', label: 'Direct phone (optional)', type: 'text' },
      { key: 'is_active', label: 'Show on the website', type: 'toggle' },
      { key: 'sort_order', label: 'Sort order', type: 'number' },
    ],
  }} />
}

export function ServicesAdmin() {
  const deps = useDepartmentOptions()
  if (deps.loading) return <Loading />
  return <ResourceAdmin config={{
    table: 'services', title: 'Services & prices', singular: 'Service', order: 'sort_order',
    description: 'The public price list, grouped by category.',
    searchKeys: ['name', 'category'], activeKey: 'is_active',
    primary: (r) => String(r.name),
    secondary: (r) => `${r.category} · ${r.price != null ? `${r.price_note ? `${r.price_note} ` : ''}${formatPrice(Number(r.price))}` : 'No price shown'}`,
    defaults: { category: 'General', is_active: true, sort_order: 0 },
    fields: [
      { key: 'name', label: 'Service name', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'text', required: true, help: 'e.g. Laboratory, Imaging, Maternity' },
      { key: 'department_id', label: 'Department', type: 'select', options: deps.options, allowEmpty: 'None' },
      { key: 'price', label: 'Price', type: 'money', help: 'Leave empty to show “Ask us”. Enter 0 for free.' },
      { key: 'price_note', label: 'Price label', type: 'text', help: 'Optional: “From”, “Package”, “Per night”…' },
      { key: 'description', label: 'Description', type: 'textarea', rows: 2 },
      { key: 'is_active', label: 'Show on the website', type: 'toggle' },
      { key: 'sort_order', label: 'Sort order', type: 'number' },
    ],
  }} />
}

export function NewsAdmin() {
  return <ResourceAdmin config={{
    table: 'posts', title: 'News & articles', singular: 'Article', order: 'published_at',
    description: 'Hospital news, events and health tips.',
    searchKeys: ['title', 'category'], activeKey: 'is_published',
    primary: (r) => String(r.title), secondary: (r) => `${r.category} · ${formatDate(String(r.published_at))}`,
    defaults: { category: 'News', is_published: true, published_at: new Date().toISOString().slice(0, 10) },
    fields: [
      { key: 'cover_path', label: 'Cover photo', type: 'image', folder: 'posts' },
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'slug', label: 'Web address', type: 'slug', from: 'title' },
      { key: 'category', label: 'Category', type: 'text', help: 'e.g. Hospital news, Health tips, Events' },
      { key: 'published_at', label: 'Date', type: 'date' },
      { key: 'excerpt', label: 'Summary', type: 'textarea', rows: 2 },
      { key: 'body', label: 'Article text', type: 'textarea', rows: 14, help: 'Leave a blank line between paragraphs. Start a line with “## ” for a heading or “- ” for a bullet point.' },
      { key: 'is_published', label: 'Published', type: 'toggle' },
    ],
  }} />
}

export function CareersAdmin() {
  return <ResourceAdmin config={{
    table: 'jobs', title: 'Careers', singular: 'Vacancy', order: 'created_at',
    description: 'Open positions shown on the Careers page.',
    searchKeys: ['title', 'department'], activeKey: 'is_open',
    primary: (r) => String(r.title), secondary: (r) => [r.department, r.employment_type, r.closes_on && `closes ${formatDate(String(r.closes_on))}`].filter(Boolean).join(' · '),
    defaults: { employment_type: 'Full-time', is_open: true },
    fields: [
      { key: 'title', label: 'Job title', type: 'text', required: true },
      { key: 'department', label: 'Department', type: 'text' },
      { key: 'employment_type', label: 'Type', type: 'select', options: ['Full-time', 'Part-time', 'Contract', 'Locum', 'Internship'].map((v) => ({ value: v, label: v })) },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'requirements', label: 'Requirements', type: 'textarea', help: 'One per line.' },
      { key: 'closes_on', label: 'Closing date', type: 'date' },
      { key: 'apply_email', label: 'Application email', type: 'email', help: 'Leave empty to use the main hospital email.' },
      { key: 'is_open', label: 'Accepting applications', type: 'toggle' },
    ],
  }} />
}

export function FaqsAdmin() {
  return <ResourceAdmin config={{
    table: 'faqs', title: 'FAQs', singular: 'Question', order: 'sort_order',
    description: 'Questions and answers on the Patients & visitors page.',
    searchKeys: ['question', 'topic'], activeKey: 'is_active',
    primary: (r) => String(r.question), secondary: (r) => String(r.topic),
    defaults: { topic: 'General', is_active: true, sort_order: 0 },
    fields: [
      { key: 'question', label: 'Question', type: 'text', required: true },
      { key: 'answer', label: 'Answer', type: 'textarea', required: true },
      { key: 'topic', label: 'Topic', type: 'text', help: 'Questions are grouped by topic, e.g. Appointments, Payments, Visiting.' },
      { key: 'is_active', label: 'Show on the website', type: 'toggle' },
      { key: 'sort_order', label: 'Sort order', type: 'number' },
    ],
  }} />
}

export function TestimonialsAdmin() {
  return <ResourceAdmin config={{
    table: 'testimonials', title: 'Testimonials', singular: 'Testimonial', order: 'sort_order',
    description: 'Patient stories on the home page. Only publish with the patient’s permission.',
    searchKeys: ['author', 'quote'], activeKey: 'is_active',
    primary: (r) => String(r.author), secondary: (r) => String(r.quote),
    defaults: { rating: 5, is_active: true, sort_order: 0 },
    fields: [
      { key: 'author', label: 'Name shown', type: 'text', required: true, help: 'First name and initial is enough, e.g. “Mary W.”' },
      { key: 'role', label: 'Description', type: 'text', help: 'e.g. Maternity patient' },
      { key: 'quote', label: 'What they said', type: 'textarea', required: true },
      { key: 'rating', label: 'Stars', type: 'select', options: [5, 4, 3].map((n) => ({ value: String(n), label: `${n} stars` })) },
      { key: 'is_active', label: 'Show on the website', type: 'toggle' },
      { key: 'sort_order', label: 'Sort order', type: 'number' },
    ],
  }} />
}
