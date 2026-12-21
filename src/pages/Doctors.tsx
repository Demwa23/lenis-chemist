import { Search, Stethoscope } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorState, GridSkeleton } from '../components/States'
import { DoctorAvatar, PageHero } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchDepartments, fetchDoctors } from '../lib/api'
import { dayShort, formatPrice } from '../lib/format'

export default function Doctors() {
  useDocumentTitle('Find a doctor', 'Search our doctors and specialists and book online.')
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const dept = params.get('department') ?? ''
  const { data, error, loading, reload } = useAsync(() => Promise.all([fetchDoctors(), fetchDepartments()]))

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (data?.[0] ?? []).filter((d) =>
      (!dept || d.department?.slug === dept) &&
      (!needle || [d.name, d.title, d.department?.name, d.qualifications, d.bio].some((v) => v?.toLowerCase().includes(needle))),
    )
  }, [data, q, dept])

  return (
    <>
      <PageHero eyebrow="Our doctors" title="Find a doctor" intro="Search by name, specialty or condition, see clinic days, and book online." crumbs={[{ label: 'Find a doctor' }]}>
        <div className="mt-8 flex max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row">
          <label className="flex flex-1 items-center gap-3 px-3">
            <Search className="h-5 w-5 text-slate-400" />
            <span className="sr-only">Search</span>
            <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="e.g. heart, children, Dr. Otieno" className="h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate-400" />
          </label>
          <label className="sr-only" htmlFor="dept">Department</label>
          <select id="dept" value={dept} onChange={(e) => set('department', e.target.value)} className="h-12 rounded-xl bg-mist px-4 text-sm text-ink outline-none">
            <option value="">All departments</option>
            {(data?.[1] ?? []).map((d) => <option key={d.id} value={d.slug}>{d.name}</option>)}
          </select>
        </div>
      </PageHero>

      <section className="container-page py-14">
        {loading ? <GridSkeleton /> : error ? <ErrorState message={error.message} onRetry={reload} /> : results.length === 0 ? (
          <EmptyState icon={<Stethoscope className="h-6 w-6" />} title="No doctors match your search" message="Try a different name or specialty, or call reception and we’ll help you find the right doctor."
            action={<button type="button" className="btn-secondary" onClick={() => setParams({})}>Clear search</button>} />
        ) : (
          <>
            <p className="mb-6 text-sm text-slate-500">{results.length} doctor{results.length === 1 ? '' : 's'}</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((d) => {
                const days = [...new Set(d.schedule.map((b) => b.day))].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
                return (
                  <article key={d.id} className="card flex flex-col p-6">
                    <div className="flex items-start gap-4">
                      <DoctorAvatar name={d.name} photo={d.photo_path} />
                      <div className="min-w-0">
                        <Link to={`/doctors/${d.slug}`} className="text-lg font-bold text-brand-950 hover:text-brand-700">{d.name}</Link>
                        <p className="text-sm text-slate-500">{d.title}</p>
                        {d.department && <Link to={`/departments/${d.department.slug}`} className="chip mt-2 bg-brand-50 text-brand-700">{d.department.name}</Link>}
                      </div>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                        <span key={day} className={`rounded-md px-2 py-1 text-[11px] font-semibold ${days.includes(day) ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-400'}`}>{dayShort[day]}</span>
                      ))}
                    </div>
                    <div className="mt-5 flex flex-1 items-end justify-between gap-3 border-t border-slate-100 pt-4">
                      <span className="text-sm text-slate-500">{d.consultation_fee != null ? <>Consultation <b className="text-brand-950">{formatPrice(d.consultation_fee)}</b></> : null}</span>
                      <div className="flex gap-2">
                        <Link to={`/doctors/${d.slug}`} className="btn-ghost btn-sm">Profile</Link>
                        {d.accepts_bookings && <Link to={`/book?doctor=${d.slug}`} className="btn-primary btn-sm">Book</Link>}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </>
        )}
      </section>
    </>
  )
}
