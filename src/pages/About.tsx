import { Compass, Eye, HeartHandshake, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'

export default function About() {
  useDocumentTitle('About us')
  const { settings } = useSettings()
  return (
    <>
      <PageHero eyebrow="About us" title={`About ${settings.hospital_name}`} intro={settings.tagline} crumbs={[{ label: 'About' }]} />
      <section className="container-page grid gap-12 py-16 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="text-3xl font-extrabold text-brand-950">Our story</h2>
          <p className="mt-5 text-lg leading-8 text-slate-700">{settings.about}</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-brand-950 p-7 text-white"><Compass className="h-6 w-6 text-sun-300" /><h3 className="mt-4 text-lg font-bold">Our mission</h3><p className="mt-2 text-sm leading-6 text-brand-100">{settings.mission}</p></div>
            <div className="rounded-2xl bg-sun-50 p-7"><Eye className="h-6 w-6 text-sun-500" /><h3 className="mt-4 text-lg font-bold text-brand-950">Our vision</h3><p className="mt-2 text-sm leading-6 text-slate-700">{settings.vision}</p></div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 self-start">
          {settings.stats.map((s) => (
            <div key={s.label} className="card p-6"><p className="font-display text-4xl font-extrabold text-brand-700">{s.value}</p><p className="mt-1 text-sm text-slate-500">{s.label}</p></div>
          ))}
        </div>
      </section>
      <section className="bg-mist py-16">
        <div className="container-page">
          <h2 className="text-center text-3xl font-extrabold text-brand-950">Our values</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: HeartHandshake, t: 'Compassion', d: 'We treat every patient as we would our own family.' },
              { icon: ShieldCheck, t: 'Safety', d: 'We follow clinical best practice and learn from every incident.' },
              { icon: Users, t: 'Teamwork', d: 'Doctors, nurses and support staff working as one.' },
              { icon: Sparkles, t: 'Integrity', d: 'Honest advice and transparent prices, always.' },
            ].map((v) => <div key={v.t} className="card p-6"><v.icon className="h-6 w-6 text-brand-600" /><h3 className="mt-4 font-bold text-brand-950">{v.t}</h3><p className="mt-1.5 text-sm text-slate-600">{v.d}</p></div>)}
          </div>
          <div className="mt-12 text-center"><Link to="/careers" className="btn-secondary">Join our team</Link></div>
          {settings.licence && <p className="mt-8 text-center text-xs text-slate-500">{settings.licence}</p>}
        </div>
      </section>
    </>
  )
}
