import { Info, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ErrorState, Spinner } from '../components/States'
import { PageHero } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchServices } from '../lib/api'
import { formatPrice } from '../lib/format'

export default function Services() {
  useDocumentTitle('Services & prices', 'Transparent prices for consultations, tests, scans and packages.')
  const { data, error, loading, reload } = useAsync(fetchServices)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')

  const categories = useMemo(() => [...new Set((data ?? []).map((s) => s.category))], [data])
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const list = (data ?? []).filter((s) => (!cat || s.category === cat) && (!needle || `${s.name} ${s.description ?? ''} ${s.category}`.toLowerCase().includes(needle)))
    return categories.map((c) => ({ c, items: list.filter((s) => s.category === c) })).filter((g) => g.items.length)
  }, [data, q, cat, categories])

  return (
    <>
      <PageHero eyebrow="Price list" title="Services & prices" intro="We publish our prices so there are no surprises. Insurance and SHA cover may reduce what you pay." crumbs={[{ label: 'Services & prices' }]} />
      <section className="container-page max-w-5xl py-14">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 px-4">
            <Search className="h-4 w-4 text-slate-400" /><span className="sr-only">Search services</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a test, scan or service" className="h-12 w-full bg-transparent text-sm outline-none" />
          </label>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="input sm:w-56" aria-label="Category">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        {loading ? <div className="py-16 text-center text-brand-700"><Spinner className="mx-auto h-7 w-7" /></div> : error ? <div className="mt-8"><ErrorState message={error.message} onRetry={reload} /></div> : (
          <div className="mt-10 space-y-10">
            {groups.length === 0 && <p className="text-center text-sm text-slate-500">No services match your search.</p>}
            {groups.map(({ c, items }) => (
              <div key={c}>
                <h2 className="text-xl font-extrabold text-brand-950">{c}</h2>
                <ul className="card mt-4 divide-y divide-slate-100">
                  {items.map((s) => (
                    <li key={s.id} className="flex items-start justify-between gap-6 px-5 py-4">
                      <div>
                        <p className="font-semibold text-brand-950">{s.name}</p>
                        {s.description && <p className="mt-0.5 text-sm text-slate-500">{s.description}</p>}
                      </div>
                      <p className="shrink-0 text-right">
                        {s.price_note && s.price_note !== 'Free' && <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">{s.price_note}</span>}
                        <span className="font-display text-lg font-extrabold text-brand-800">{s.price != null ? formatPrice(s.price) : 'Ask us'}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="flex gap-3 rounded-2xl bg-brand-50 p-5 text-sm text-brand-900"><Info className="h-5 w-5 shrink-0" /> Prices are a guide and may change. Your final bill depends on the care you receive. Ask our billing desk for a written estimate before any planned procedure.</p>
          </div>
        )}
      </section>
    </>
  )
}
