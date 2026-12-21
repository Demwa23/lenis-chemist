import { ArrowRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DepartmentIcon } from '../components/Icon'
import { ErrorState, GridSkeleton } from '../components/States'
import { PageHero } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchDepartments } from '../lib/api'

export default function Departments() {
  useDocumentTitle('Departments', 'Our departments and specialist clinics.')
  const { data, error, loading, reload } = useAsync(fetchDepartments)
  return (
    <>
      <PageHero eyebrow="Departments" title="Specialist care, under one roof" intro="Explore our departments and clinics to find the right team for you." crumbs={[{ label: 'Departments' }]} />
      <section className="container-page py-14">
        {loading ? <GridSkeleton /> : error ? <ErrorState message={error.message} onRetry={reload} /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data!.map((d) => (
              <Link key={d.id} to={`/departments/${d.slug}`} className="group card flex flex-col p-7 transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                    <DepartmentIcon name={d.icon} className="h-7 w-7" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-brand-600" />
                </div>
                <h2 className="mt-6 text-xl font-bold text-brand-950">{d.name}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{d.summary}</p>
                {d.location && <p className="mt-5 flex items-center gap-1.5 text-xs text-slate-400"><MapPin className="h-3.5 w-3.5" /> {d.location}</p>}
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
