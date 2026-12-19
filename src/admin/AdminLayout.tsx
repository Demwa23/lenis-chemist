import { ExternalLink, LayoutDashboard, LogOut, Package, Settings, Tags } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { LogoMark } from '../components/Logo'
import { useAuth } from '../hooks/AuthContext'
import { ToastProvider } from './ui'

const items = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/settings', label: 'Pharmacy details', short: 'Details', icon: Settings },
]

export default function AdminLayout() {
  const { session, signOut } = useAuth()
  return (
    <ToastProvider>
      <div className="min-h-screen bg-stone-25 lg:flex">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-stone-200 bg-white p-5 lg:flex">
          <Link to="/admin" className="flex items-center gap-2.5"><LogoMark /><span className="font-display text-lg font-semibold text-forest-900">Dashboard</span></Link>
          <nav className="mt-8 flex flex-col gap-1">
            {items.map((i) => (
              <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-mint-100 text-forest-900' : 'text-stone-600 hover:bg-stone-50'}`}>
                <i.icon className="h-4 w-4" /> {i.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto space-y-1 border-t border-stone-100 pt-4">
            <a href={import.meta.env.BASE_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-stone-600 hover:bg-stone-50"><ExternalLink className="h-4 w-4" /> View website</a>
            <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-stone-600 hover:bg-stone-50"><LogOut className="h-4 w-4" /> Sign out</button>
            <p className="truncate px-3 pt-2 text-xs text-stone-400">{session?.user.email}</p>
          </div>
        </aside>

        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-stone-200 bg-white/95 px-4 backdrop-blur lg:hidden">
          <Link to="/admin" className="flex items-center gap-2"><LogoMark className="h-8 w-8" /><span className="font-display font-semibold text-forest-900">Dashboard</span></Link>
          <div className="flex items-center gap-1">
            <a href={import.meta.env.BASE_URL} target="_blank" rel="noopener noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 hover:bg-stone-100" aria-label="View website"><ExternalLink className="h-4 w-4" /></a>
            <button type="button" onClick={signOut} className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 hover:bg-stone-100" aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 pb-28 sm:px-8 lg:py-10 lg:pb-10">
          <div className="mx-auto max-w-6xl"><Outlet /></div>
        </main>

        {/* Mobile bottom nav */}
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          {items.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${isActive ? 'text-forest-800' : 'text-stone-500'}`}>
              <i.icon className="h-5 w-5" /> {i.short ?? i.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </ToastProvider>
  )
}
