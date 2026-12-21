import { CalendarCheck, Megaphone, MessageCircle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useSettings } from '../hooks/SettingsContext'
import { whatsappLink } from '../lib/format'
import { isSupabaseConfigured } from '../lib/supabase'
import { Footer } from './Footer'
import { Header } from './Header'

export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

export function Layout() {
  const { settings } = useSettings()
  const { pathname } = useLocation()
  const [hideNotice, setHideNotice] = useState(() => sessionStorage.getItem('notice-hidden') === settings.announcement)
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.hospital_name}, I have an enquiry.`)
  const onBooking = pathname.startsWith('/book')

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand-800 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      {!isSupabaseConfigured && (
        <div className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">Preview mode: showing sample content. Connect Supabase to go live.</div>
      )}
      {settings.announcement && !hideNotice && (
        <div className="bg-sun-100 text-sun-500">
          <div className="container-page flex items-center gap-3 py-2 text-sm text-brand-950">
            <Megaphone className="h-4 w-4 shrink-0 text-sun-500" />
            <p className="flex-1">{settings.announcement}</p>
            <button type="button" aria-label="Dismiss announcement" className="rounded p-1 hover:bg-sun-200" onClick={() => { sessionStorage.setItem('notice-hidden', settings.announcement ?? ''); setHideNotice(true) }}>
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      <Header />
      <main id="main" className="flex-1"><Outlet /></main>
      <Footer />

      {/* Mobile sticky action bar */}
      {!onBooking && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-slate-200 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
          <Link to="/book" className="btn-primary flex-1"><CalendarCheck className="h-4 w-4" /> Book</Link>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1"><MessageCircle className="h-4 w-4" /> WhatsApp</a>}
        </div>
      )}
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" className="fixed right-6 bottom-6 z-30 hidden h-14 w-14 items-center justify-center rounded-full bg-[#1f9d55] text-white shadow-lift transition hover:scale-105 sm:flex">
          <MessageCircle className="h-6 w-6" />
        </a>
      )}
      <div className="h-[72px] sm:hidden" aria-hidden="true" />
    </div>
  )
}
