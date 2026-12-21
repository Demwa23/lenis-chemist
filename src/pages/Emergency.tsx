import { Ambulance, Brain, Flame, HeartPulse, Phone, Siren, Wind } from 'lucide-react'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { telLink } from '../lib/format'

export default function Emergency() {
  useDocumentTitle('Emergency care', '24-hour emergency department and ambulance.')
  const { settings } = useSettings()
  const signs = [
    { icon: HeartPulse, t: 'Chest pain or pressure', d: 'Especially with sweating, breathlessness or pain spreading to the arm or jaw.' },
    { icon: Brain, t: 'Signs of a stroke', d: 'Face drooping, arm weakness, slurred speech. Note the time it started.' },
    { icon: Wind, t: 'Severe difficulty breathing', d: 'Or a child who is breathing very fast, wheezing or turning blue.' },
    { icon: Flame, t: 'Serious injury or burns', d: 'Road accidents, deep wounds, heavy bleeding, large burns or broken bones.' },
  ]
  return (
    <>
      <section className="relative overflow-hidden bg-red-700 text-white">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="container-page relative py-14 sm:py-20">
          <span className="chip bg-white/15"><Siren className="h-3.5 w-3.5" /> Open 24 hours · 7 days</span>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold sm:text-6xl">Emergency & ambulance</h1>
          <p className="mt-4 max-w-2xl text-lg text-red-100">If someone’s life is in danger, call now. Our team will tell you what to do while help is on the way.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={telLink(settings.emergency_phone) ?? '#'} className="btn bg-white px-7 py-4 text-base text-red-700 hover:bg-red-50"><Phone className="h-5 w-5" /> Emergency {settings.emergency_phone}</a>
            {settings.ambulance_phone && <a href={telLink(settings.ambulance_phone)!} className="btn border border-white/40 px-7 py-4 text-base text-white hover:bg-white/10"><Ambulance className="h-5 w-5" /> Ambulance {settings.ambulance_phone}</a>}
          </div>
        </div>
      </section>
      <section className="container-page grid gap-12 py-16 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-extrabold text-brand-950">Come straight to casualty if you notice</h2>
          <div className="mt-6 space-y-3">
            {signs.map((s) => (
              <div key={s.t} className="flex gap-4 rounded-2xl border border-red-100 bg-red-50/50 p-5">
                <s.icon className="h-6 w-6 shrink-0 text-red-600" />
                <div><p className="font-bold text-brand-950">{s.t}</p><p className="mt-1 text-sm text-slate-600">{s.d}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-brand-950">What happens when you arrive</h2>
          <ol className="mt-6 space-y-5">
            {[
              ['Triage', 'A nurse checks you within minutes and decides how urgently you need to be seen.'],
              ['Treatment', 'The most serious cases are seen first. Our doctors can call on the lab, imaging and theatre at any hour.'],
              ['Payment later', 'We stabilise every emergency patient first. Insurance and payment are sorted out afterwards.'],
              ['Admission or home', 'You are either admitted to a ward or sent home with medicines and follow-up advice.'],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-700 font-bold text-white">{i + 1}</span>
                <div><p className="font-bold text-brand-950">{t}</p><p className="mt-1 text-sm text-slate-600">{d}</p></div>
              </li>
            ))}
          </ol>
          {settings.address && <p className="mt-8 rounded-2xl bg-mist p-5 text-sm text-slate-700"><b className="text-brand-950">Emergency entrance:</b> {settings.address}. {settings.maps_url && <a href={settings.maps_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline">Get directions</a>}</p>}
        </div>
      </section>
    </>
  )
}
