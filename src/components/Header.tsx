import { CalendarCheck, Clock, Menu, Phone, Siren, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useSettings } from '../hooks/SettingsContext'
import { telLink } from '../lib/format'
import { Logo } from './Logo'

export const navItems = [
  { to: '/departments', label: 'Departments' },
  { to: '/doctors', label: 'Find a doctor' },
  { to: '/services', label: 'Services & prices' },
  { to: '/patients', label: 'Patients & visitors' },
  { to: '/news', label: 'News' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Header() {
  const { settings } = useSettings()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const emergency = settings.emergency_phone || settings.phone

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      <div className="bg-brand-950 text-xs text-brand-100">
        <div className="container-page flex h-10 items-center justify-between gap-4">
          <a href={telLink(emergency) ?? '#'} className="flex items-center gap-2 font-semibold text-white">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-600 animate-pulse-ring"><Siren className="h-3 w-3" /></span>
            <span className="hidden sm:inline">24/7 Emergency:</span> {emergency}
          </a>
          <div className="flex items-center gap-5">
            <span className="hidden items-center gap-1.5 md:flex"><Clock className="h-3.5 w-3.5" /> Outpatient {settings.opening_hours.find((h) => /outpatient/i.test(h.label))?.hours ?? 'open daily'}</span>
            <Link to="/appointment-status" className="font-semibold hover:text-white">Check my appointment</Link>
          </div>
        </div>
      </div>

      <header className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition-shadow ${scrolled ? 'border-slate-200 shadow-sm' : 'border-transparent'}`}>
        <div className="container-page flex h-[72px] items-center justify-between gap-6">
          <Logo />
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
            {navItems.map((i) => (
              <NavLink key={i.to} to={i.to} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:text-brand-900'}`}>
                {i.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/book" className="btn-primary hidden sm:inline-flex"><CalendarCheck className="h-4 w-4" /> Book appointment</Link>
            <a href={telLink(settings.phone) ?? '#'} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-brand-800 sm:hidden" aria-label="Call reception"><Phone className="h-5 w-5" /></a>
            <button type="button" onClick={() => setOpen(true)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-brand-900 xl:hidden" aria-label="Open menu" aria-expanded={open}>
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-brand-950/50 backdrop-blur-sm animate-fade-in" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white p-5 shadow-lift animate-fade-in">
            <div className="flex items-center justify-between">
              <Logo />
              <button type="button" onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100" aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile">
              <NavLink to="/" end className={({ isActive }) => `rounded-xl px-4 py-3 text-base font-medium ${isActive ? 'bg-brand-50 text-brand-900' : 'text-slate-700'}`}>Home</NavLink>
              {navItems.map((i) => (
                <NavLink key={i.to} to={i.to} className={({ isActive }) => `rounded-xl px-4 py-3 text-base font-medium ${isActive ? 'bg-brand-50 text-brand-900' : 'text-slate-700'}`}>{i.label}</NavLink>
              ))}
              <NavLink to="/careers" className="rounded-xl px-4 py-3 text-base font-medium text-slate-700">Careers</NavLink>
            </nav>
            <div className="mt-auto space-y-2">
              <Link to="/book" className="btn-primary w-full"><CalendarCheck className="h-4 w-4" /> Book appointment</Link>
              <a href={telLink(emergency) ?? '#'} className="btn-emergency w-full"><Siren className="h-4 w-4" /> Emergency: {emergency}</a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
