import { Briefcase, CalendarClock, MapPin, Mail } from 'lucide-react'
import { EmptyState, ErrorState, Spinner } from '../components/States'
import { PageHero } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { fetchJobs } from '../lib/api'
import { formatDate } from '../lib/format'

export default function Careers() {
  useDocumentTitle('Careers', 'Join our team of doctors, nurses and healthcare professionals.')
  const { settings } = useSettings()
  const { data, error, loading, reload } = useAsync(fetchJobs)
  return (
    <>
      <PageHero eyebrow="Careers" title="Build your career with us" intro="We’re always looking for caring, skilled people to join our clinical and support teams." crumbs={[{ label: 'Careers' }]} />
      <section className="container-page max-w-4xl py-14">
        {loading ? <div className="text-center text-brand-700"><Spinner className="mx-auto h-7 w-7" /></div> : error ? <ErrorState message={error.message} onRetry={reload} /> : data!.length === 0 ? (
          <EmptyState icon={<Briefcase className="h-6 w-6" />} title="No open positions right now" message={`You can still send your CV to ${settings.email ?? 'our HR team'} and we’ll keep it on file.`} />
        ) : (
          <div className="space-y-4">
            {data!.map((j) => {
              const email = j.apply_email || settings.email
              return (
                <details key={j.id} className="group card p-6 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-brand-950">{j.title}</h2>
                      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                        {j.department && <span className="flex items-center gap-1.5"><Briefcase className="h-4 w-4" /> {j.department} · {j.employment_type}</span>}
                        {j.location && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {j.location}</span>}
                        {j.closes_on && <span className="flex items-center gap-1.5"><CalendarClock className="h-4 w-4" /> Closes {formatDate(j.closes_on)}</span>}
                      </p>
                    </div>
                    <span className="btn-secondary btn-sm group-open:hidden">View details</span>
                  </summary>
                  <div className="mt-6 border-t border-slate-100 pt-6 text-sm leading-7 text-slate-700">
                    <p>{j.description}</p>
                    {j.requirements && (<><h3 className="mt-5 font-bold text-brand-950">Requirements</h3><ul className="mt-2 list-disc space-y-1 pl-5">{j.requirements.split('\n').filter(Boolean).map((r) => <li key={r}>{r}</li>)}</ul></>)}
                    {email && <a href={`mailto:${email}?subject=${encodeURIComponent(`Application: ${j.title}`)}`} className="btn-primary mt-6"><Mail className="h-4 w-4" /> Apply by email</a>}
                  </div>
                </details>
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}
