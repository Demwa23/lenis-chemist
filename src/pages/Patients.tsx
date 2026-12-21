import { BedDouble, ChevronDown, Clock, FileText, ShieldCheck, Users } from 'lucide-react'
import { useMemo } from 'react'
import { PageHero } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { fetchFaqs } from '../lib/api'

export default function Patients() {
  useDocumentTitle('Patients & visitors', 'Visiting hours, insurance, admission guide and FAQs.')
  const { settings } = useSettings()
  const faqs = useAsync(fetchFaqs)
  const topics = useMemo(() => [...new Set((faqs.data ?? []).map((f) => f.topic))], [faqs.data])

  return (
    <>
      <PageHero eyebrow="Patients & visitors" title="Everything you need for your visit" intro="Opening and visiting hours, insurance, what to bring for admission, and answers to common questions." crumbs={[{ label: 'Patients & visitors' }]} />
      <section className="container-page grid gap-6 py-14 md:grid-cols-2">
        <HoursCard icon={Clock} title="Opening hours" rows={settings.opening_hours} />
        <HoursCard icon={Users} title="Visiting hours" rows={settings.visiting_hours} note="Two visitors per patient at a time. Please wash or sanitise your hands when entering and leaving wards." />
      </section>

      <section className="bg-mist py-14">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="flex items-center gap-3 text-2xl font-extrabold text-brand-950"><ShieldCheck className="h-6 w-6 text-brand-600" /> Insurance & payment</h2>
            <p className="mt-3 text-slate-600">We accept SHA, M-Pesa, cards, cash and the insurers below. Bring your insurance card and ID on every visit. For planned admissions and surgery, our billing team will get pre-authorisation from your insurer.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {settings.insurers.map((i) => <span key={i} className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-brand-900 ring-1 ring-slate-200">{i}</span>)}
            </div>
          </div>
          <div>
            <h2 className="flex items-center gap-3 text-2xl font-extrabold text-brand-950"><BedDouble className="h-6 w-6 text-brand-600" /> Coming in for admission</h2>
            <ul className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
              {['National ID or birth certificate', 'Insurance or SHA card', 'Referral letter, if you have one', 'All current medicines', 'Previous test results and X-rays', 'Toiletries and a change of clothes', 'Phone charger', 'A light snack for your companion'].map((i) => (
                <li key={i} className="flex gap-2 rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200/70"><FileText className="h-4 w-4 shrink-0 text-brand-500" /> {i}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container-page max-w-3xl py-14">
        <h2 className="text-center text-3xl font-extrabold text-brand-950">Frequently asked questions</h2>
        {topics.map((t) => (
          <div key={t} className="mt-10">
            <h3 className="eyebrow">{t}</h3>
            <div className="mt-3 space-y-2">
              {faqs.data!.filter((f) => f.topic === t).map((f) => (
                <details key={f.id} className="group card px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-brand-950">{f.question}<ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition group-open:rotate-180" /></summary>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  )
}

function HoursCard({ icon: Icon, title, rows, note }: { icon: typeof Clock; title: string; rows: { label: string; hours: string }[]; note?: string }) {
  return (
    <div className="card p-6 sm:p-8">
      <h2 className="flex items-center gap-3 text-xl font-extrabold text-brand-950"><Icon className="h-5 w-5 text-brand-600" /> {title}</h2>
      <ul className="mt-4 divide-y divide-slate-100 text-sm">
        {rows.map((r) => <li key={r.label} className="flex justify-between gap-4 py-3"><span className="text-slate-600">{r.label}</span><span className="text-right font-semibold text-brand-950">{r.hours}</span></li>)}
      </ul>
      {note && <p className="mt-4 text-xs leading-5 text-slate-500">{note}</p>}
    </div>
  )
}
