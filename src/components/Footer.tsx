import { Mail, MapPin, Phone, Siren } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSettings } from '../hooks/SettingsContext'
import { telLink } from '../lib/format'
import { Logo } from './Logo'

export function Footer() {
  const { settings } = useSettings()
  const year = new Date().getFullYear()
  const cols = [
    { title: 'Patients', links: [['/book', 'Book an appointment'], ['/appointment-status', 'Check my appointment'], ['/doctors', 'Find a doctor'], ['/services', 'Services & prices'], ['/patients', 'Visiting hours & insurance']] },
    { title: 'Hospital', links: [['/departments', 'Departments'], ['/emergency', 'Emergency care'], ['/about', 'About us'], ['/news', 'News & health tips'], ['/careers', 'Careers']] },
  ] as const
  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-6 text-brand-200/80">{settings.tagline}</p>
          <a href={telLink(settings.emergency_phone) ?? '#'} className="mt-6 inline-flex items-center gap-3 rounded-2xl bg-red-600/15 px-4 py-3 text-white ring-1 ring-red-500/30 hover:bg-red-600/25">
            <Siren className="h-5 w-5 text-red-400" />
            <span><span className="block text-[11px] uppercase tracking-wider text-red-200">Emergency, 24/7</span><span className="font-display text-lg font-bold">{settings.emergency_phone}</span></span>
          </a>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-sm font-bold text-white">{c.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map(([to, label]) => <li key={to}><Link to={to} className="text-brand-200/80 hover:text-white">{label}</Link></li>)}
            </ul>
          </div>
        ))}
        <div>
          <h3 className="text-sm font-bold text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-brand-200/80">
            {settings.address && <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />{settings.address}</li>}
            {settings.phone && <li><a href={telLink(settings.phone)!} className="flex gap-3 hover:text-white"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />{settings.phone}</a></li>}
            {settings.email && <li><a href={`mailto:${settings.email}`} className="flex gap-3 break-all hover:text-white"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />{settings.email}</a></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-brand-200/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings.hospital_name}. {settings.licence}</p>
          <p className="flex gap-4"><Link to="/privacy" className="hover:text-white">Privacy</Link><Link to="/admin" className="hover:text-white">Staff login</Link></p>
        </div>
      </div>
    </footer>
  )
}
