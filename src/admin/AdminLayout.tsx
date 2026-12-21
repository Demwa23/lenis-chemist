import {
  Briefcase, Building2, CalendarDays, CircleHelp, ExternalLink, Inbox, LayoutDashboard, LogOut, MessageSquareQuote,
  Newspaper, Settings, Stethoscope, Wallet,
} from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { LogoMark } from '../components/Logo'
import { useAuth } from '../hooks/AuthContext'
import { ToastProvider } from './ui'

const groups = [
  { title: 'Front desk', items: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/admin/messages', label: 'Messages', icon: Inbox },
  ] },
  { title: 'Website content', items: [
    { to: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
    { to: '/admin/departments', label: 'Departments', icon: Building2 },
    { to: '/admin/services', label: 'Services & prices', icon: Wallet },
    { to: '/admin/news', label: 'News', icon: Newspaper },
    { to: '/admin/careers', label: 'Careers', icon: Briefcase },
    { to: '/admin/faqs', label: 'FAQs', icon: CircleHelp },
    { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    { to: '/admin/settings', label: 'Hospital details', icon: Settings },
  ] },
]
const all = groups.flatMap((g) => g.items)

export default function AdminLayout() {
  const { session, signOut } = useAuth()
  return (
    <ToastProvider>
      <div className="min-h-screen bg-mist lg:flex">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white p-5 lg:flex">
          <Link to="/admin" className="flex items-center gap-2.5"><LogoMark /><span className="font-display text-lg font-extrabold text-brand-950">Staff portal</span></Link>
          {groups.map((g) => (
            <div key={g.title} className="mt-7">
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">{g.title}</p>
              <nav className="mt-2 flex flex-col gap-0.5">
                {g.items.map((i) => (
                  <NavLink key={i.to} to={i.to} end={'end' in i} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-900' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <i.icon className="h-4 w-4" /> {i.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
          <div className="mt-auto space-y-1 border-t border-slate-100 pt-4">
            <a href={import.meta.env.BASE_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"><ExternalLink className="h-4 w-4" /> View website</a>
            <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"><LogOut className="h-4 w-4" /> Sign out</button>
            <p className="truncate px-3 pt-2 text-xs text-slate-400">{session?.user.email}</p>
          </div>
        </aside>

        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link to="/admin" className="flex items-center gap-2"><LogoMark className="h-8 w-8" /><span className="font-display font-extrabold text-brand-950">Staff portal</span></Link>
            <div className="flex items-center gap-1">
              <a href={import.meta.env.BASE_URL} target="_blank" rel="noopener noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100" aria-label="View website"><ExternalLink className="h-4 w-4" /></a>
              <button type="button" onClick={signOut} className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100" aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
            </div>
          </div>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2">
            {all.map((i) => (
              <NavLink key={i.to} to={i.to} end={'end' in i} className={({ isActive }) => `flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${isActive ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                <i.icon className="h-3.5 w-3.5" /> {i.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-10">
          <div className="mx-auto max-w-6xl"><Outlet /></div>
        </main>
      </div>
    </ToastProvider>
  )
}
