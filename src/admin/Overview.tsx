import { ArrowRight, Building2, CalendarDays, Clock, Inbox, Stethoscope } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorState, Spinner } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchAppointments, fetchDashboardCounts } from '../lib/api'
import { formatDate, formatTime, toIsoDate } from '../lib/format'
import { statusLabel, statusTone } from '../pages/AppointmentStatus'
import { PageHeader } from './ui'

export default function Overview() {
  useDocumentTitle('Dashboard')
  const today = toIsoDate(new Date())
  const { data, error, loading, reload } = useAsync(() => Promise.all([fetchDashboardCounts(today), fetchAppointments(today, today)]))
  if (loading) return <div className="py-20 text-center text-brand-700"><Spinner className="mx-auto h-7 w-7" /></div>
  if (error) return <ErrorState message={error.message} onRetry={reload} />
  const [c, todays] = data!
  const tiles = [
    { label: 'Appointments today', value: c.todayCount, icon: CalendarDays, to: '/admin/appointments', tone: 'bg-brand-700 text-white' },
    { label: 'Awaiting confirmation', value: c.pending, icon: Clock, to: '/admin/appointments?status=pending', tone: 'bg-sun-100 text-brand-950' },
    { label: 'New messages', value: c.newMessages, icon: Inbox, to: '/admin/messages', tone: 'bg-white text-brand-950' },
    { label: 'Doctors listed', value: c.doctors, icon: Stethoscope, to: '/admin/doctors', tone: 'bg-white text-brand-950' },
    { label: 'Departments', value: c.departments, icon: Building2, to: '/admin/departments', tone: 'bg-white text-brand-950' },
  ]
  return (
    <>
      <PageHeader title="Good day 👋" description={formatDate(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {tiles.map((t) => (
          <Link key={t.label} to={t.to} className={`rounded-2xl p-5 shadow-card ring-1 ring-black/5 transition hover:-translate-y-0.5 ${t.tone}`}>
            <t.icon className="h-5 w-5 opacity-70" />
            <p className="mt-4 font-display text-3xl font-extrabold">{t.value}</p>
            <p className="mt-1 text-xs opacity-80">{t.label}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-xl font-bold text-brand-950">Today’s list</h2>
        <Link to="/admin/appointments" className="text-sm font-semibold text-brand-700">All appointments <ArrowRight className="inline h-4 w-4" /></Link>
      </div>
      {todays.length === 0 ? <p className="card mt-4 p-8 text-center text-sm text-slate-500">No appointments booked for today.</p> : (
        <ul className="card mt-4 divide-y divide-slate-100">
          {todays.map((a) => (
            <li key={a.id} className="flex items-center gap-4 px-5 py-3">
              <span className="w-20 shrink-0 font-display font-bold text-brand-950">{a.appointment_time ? formatTime(a.appointment_time) : 'Any time'}</span>
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{a.patient_name}</span><span className="block truncate text-xs text-slate-500">{a.doctor?.name ?? 'First available'} · {a.department?.name}</span></span>
              <span className={`chip shrink-0 ring-1 ${statusTone[a.status]}`}>{statusLabel[a.status]}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
