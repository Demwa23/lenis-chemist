import { MessageCircle } from 'lucide-react'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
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
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.pharmacy_name}, I have an enquiry.`)
  const onProductPage = pathname.startsWith('/products/')

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-forest-800 focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      {!isSupabaseConfigured && (
        <div className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
          Preview mode: showing sample products. Connect Supabase to show the live catalogue.
        </div>
      )}
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {wa && !onProductPage && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          className="fixed right-4 bottom-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#1f9d55] text-white shadow-lift transition hover:scale-105 sm:right-6 sm:bottom-6"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      )}
    </div>
  )
}
