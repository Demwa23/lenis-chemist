import { CalendarCheck, CheckCircle2, MapPin, Phone } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { DepartmentIcon } from '../components/Icon'
import { ErrorState, Spinner } from '../components/States'
import { DoctorAvatar, PageHero } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { fetchDepartments, fetchDoctors, fetchServices } from '../lib/api'
import { formatPrice, telLink } from '../lib/format'
import NotFound from './NotFound'

export default function DepartmentDetail() {
  const { slug } = useParams()
  const { settings } = useSettings()
  const { data, error, loading, reload } = useAsync(() => Promise.all([fetchDepartments(), fetchDoctors(), fetchServices()]), [slug])
  const department = data?.[0].find((d) => d.slug === slug)
  useDocumentTitle(department?.name, department?.summary ?? undefined)

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center text-brand-700"><Spinner className="h-7 w-7" /></div>
  if (error) return <div className="container-page py-14"><ErrorState message={error.message} onRetry={reload} /></div>
  if (!department) return <NotFound />

  const doctors = data![1].filter((d) => d.department_id === department.id)
  const services = data![2].filter((s) => s.department_id === department.id)
  const phone = department.phone || settings.phone

  return (
    <>
      <PageHero eyebrow="Department" title={department.name} intro={department.summary} crumbs={[{ to: '/departments', label: 'Departments' }, { label: department.name }]}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={`/book?department=${department.slug}`} className="btn-accent"><CalendarCheck className="h-4 w-4" /> Book in {department.name}</Link>
          {phone && <a href={telLink(phone)!} className="btn border border-white/25 text-white hover:bg-white/10"><Phone className="h-4 w-4" /> {phone}</a>}
        </div>
      </PageHero>

      <section className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><DepartmentIcon name={department.icon} className="h-8 w-8" /></div>
          <p className="mt-6 text-lg leading-8 text-slate-700">{department.description}</p>

          {department.services.length > 0 && (
            <>
              <h2 className="mt-12 text-2xl font-extrabold text-brand-950">What we offer</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {department.services.map((s) => (
                  <li key={s} className="flex items-center gap-3 rounded-xl bg-mist px-4 py-3 text-sm font-medium text-brand-950"><CheckCircle2 className="h-5 w-5 shrink-0 text-brand-500" /> {s}</li>
                ))}
              </ul>
            </>
          )}

          {doctors.length > 0 && (
            <>
              <h2 className="mt-12 text-2xl font-extrabold text-brand-950">Our doctors</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {doctors.map((d) => (
                  <Link key={d.id} to={`/doctors/${d.slug}`} className="card flex items-center gap-4 p-4 transition hover:shadow-lift">
                    <DoctorAvatar name={d.name} photo={d.photo_path} className="h-16 w-16 text-lg" rounded="rounded-xl" />
                    <span><span className="block font-bold text-brand-950">{d.name}</span><span className="text-sm text-slate-500">{d.title}</span></span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          {department.location && (
            <div className="card p-6">
              <p className="flex items-center gap-2 text-sm font-bold text-brand-950"><MapPin className="h-4 w-4 text-brand-600" /> Where to find us</p>
              <p className="mt-2 text-sm text-slate-600">{department.location}</p>
            </div>
          )}
          {services.length > 0 && (
            <div className="card p-6">
              <p className="text-sm font-bold text-brand-950">Common prices</p>
              <ul className="mt-3 divide-y divide-slate-100 text-sm">
                {services.slice(0, 6).map((s) => (
                  <li key={s.id} className="flex justify-between gap-3 py-2.5"><span className="text-slate-600">{s.name}</span><span className="shrink-0 font-semibold text-brand-950">{s.price_note && s.price_note !== 'Free' && s.price_note !== 'Package' ? `${s.price_note} ` : ''}{formatPrice(s.price)}</span></li>
                ))}
              </ul>
              <Link to="/services" className="mt-3 inline-block text-sm font-semibold text-brand-700">Full price list →</Link>
            </div>
          )}
        </aside>
      </section>
    </>
  )
}
