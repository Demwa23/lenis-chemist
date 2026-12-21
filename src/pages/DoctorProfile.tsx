import { Award, CalendarCheck, Clock, GraduationCap, Languages, Wallet } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState, Spinner } from '../components/States'
import { DoctorAvatar } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchDoctorBySlug } from '../lib/api'
import { dayNames, formatPrice, formatTime } from '../lib/format'
import { scheduleSummary } from '../lib/slots'
import NotFound from './NotFound'

export default function DoctorProfile() {
  const { slug = '' } = useParams()
  const { data: doctor, error, loading, reload } = useAsync(() => fetchDoctorBySlug(slug), [slug])
  useDocumentTitle(doctor?.name, doctor ? `${doctor.name}, ${doctor.title}` : undefined)

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center text-brand-700"><Spinner className="h-7 w-7" /></div>
  if (error) return <div className="container-page py-14"><ErrorState message={error.message} onRetry={reload} /></div>
  if (!doctor) return <NotFound />

  const facts = [
    { icon: GraduationCap, label: 'Qualifications', value: doctor.qualifications },
    { icon: Award, label: 'Experience', value: doctor.years_experience != null ? `${doctor.years_experience} years` : null },
    { icon: Languages, label: 'Languages', value: doctor.languages.join(', ') || null },
    { icon: Wallet, label: 'Consultation fee', value: doctor.consultation_fee != null ? formatPrice(doctor.consultation_fee) : null },
  ].filter((f) => f.value)

  return (
    <>
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <div className="container-page py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="mb-8 text-xs text-slate-500"><Link to="/" className="hover:text-brand-700">Home</Link> / <Link to="/doctors" className="hover:text-brand-700">Doctors</Link> / <span className="text-slate-700">{doctor.name}</span></nav>
          <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
            <DoctorAvatar name={doctor.name} photo={doctor.photo_path} className="h-36 w-36 text-4xl shadow-lift" rounded="rounded-3xl" />
            <div>
              {doctor.department && <Link to={`/departments/${doctor.department.slug}`} className="chip bg-brand-100 text-brand-800">{doctor.department.name}</Link>}
              <h1 className="mt-3 text-3xl font-extrabold text-brand-950 sm:text-5xl">{doctor.name}</h1>
              <p className="mt-2 text-lg text-slate-600">{doctor.title}</p>
              {doctor.accepts_bookings && <Link to={`/book?doctor=${doctor.slug}`} className="btn-primary mt-6"><CalendarCheck className="h-4 w-4" /> Book with {doctor.name.split(' ').slice(0, 2).join(' ')}</Link>}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-10 pb-16 lg:grid-cols-[1fr_360px]">
        <div>
          <h2 className="text-2xl font-extrabold text-brand-950">About</h2>
          <p className="mt-4 text-base leading-8 text-slate-700">{doctor.bio}</p>
          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.label} className="flex gap-4 rounded-2xl bg-mist p-5">
                <f.icon className="h-5 w-5 shrink-0 text-brand-600" />
                <div><dt className="text-xs font-semibold text-slate-500">{f.label}</dt><dd className="mt-1 text-sm font-semibold text-brand-950">{f.value}</dd></div>
              </div>
            ))}
          </dl>
        </div>
        <aside className="card self-start p-6 lg:sticky lg:top-28">
          <p className="flex items-center gap-2 font-bold text-brand-950"><Clock className="h-4 w-4 text-brand-600" /> Clinic days</p>
          {doctor.schedule.length === 0 ? <p className="mt-3 text-sm text-slate-500">By appointment. Please call reception.</p> : (
            <ul className="mt-4 divide-y divide-slate-100 text-sm">
              {scheduleSummary(doctor.schedule).map((s) => (
                <li key={s.day} className="flex justify-between py-2.5">
                  <span className="text-slate-600">{dayNames[s.day]}</span>
                  <span className="text-right font-semibold text-brand-950">{s.ranges.map((r) => r.split('–').map(formatTime).join(' – ')).join(', ')}</span>
                </li>
              ))}
            </ul>
          )}
          {doctor.accepts_bookings && <Link to={`/book?doctor=${doctor.slug}`} className="btn-primary mt-5 w-full">See available times</Link>}
        </aside>
      </section>
    </>
  )
}
