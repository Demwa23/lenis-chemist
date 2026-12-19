import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSettings } from '../hooks/SettingsContext'
import { telLink, whatsappLink } from '../lib/format'
import { Logo } from './Logo'

export function Footer() {
  const { settings } = useSettings()
  const tel = telLink(settings.phone)
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.pharmacy_name}, I have an enquiry.`)
  const year = new Date().getFullYear()

  return (
    <footer className="mt-24 bg-forest-950 text-forest-100/80">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="space-y-5">
          <Logo light />
          <p className="max-w-xs text-sm leading-6">
            {settings.tagline || 'Your trusted neighbourhood pharmacy'}. Genuine products and professional advice from registered pharmacists.
          </p>
          {settings.ppb_licence && <p className="text-xs text-forest-200/60">PPB licence no. {settings.ppb_licence}</p>}
        </div>

        <div>
          <h3 className="mb-4 font-sans text-sm font-semibold text-white">Explore</h3>
          <ul className="space-y-3 text-sm">
            <li><Link to="/products" className="hover:text-white">All products</Link></li>
            <li><Link to="/categories" className="hover:text-white">Categories</Link></li>
            <li><Link to="/about" className="hover:text-white">About us</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link to="/privacy" className="hover:text-white">Privacy policy</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-sans text-sm font-semibold text-white">Opening hours</h3>
          {settings.opening_hours.length ? (
            <ul className="space-y-3 text-sm">
              {settings.opening_hours.map((h) => (
                <li key={h.days} className="flex gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-forest-300" />
                  <span><span className="block text-white/90">{h.days}</span>{h.hours}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm">Please call us for current opening hours.</p>
          )}
        </div>

        <div>
          <h3 className="mb-4 font-sans text-sm font-semibold text-white">Get in touch</h3>
          <ul className="space-y-3 text-sm">
            {tel && <li><a href={tel} className="flex gap-2 hover:text-white"><Phone className="mt-0.5 h-4 w-4 text-forest-300" />{settings.phone}</a></li>}
            {wa && <li><a href={wa} target="_blank" rel="noopener noreferrer" className="flex gap-2 hover:text-white"><MessageCircle className="mt-0.5 h-4 w-4 text-forest-300" />WhatsApp enquiries</a></li>}
            {settings.email && <li><a href={`mailto:${settings.email}`} className="flex gap-2 break-all hover:text-white"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-forest-300" />{settings.email}</a></li>}
            {settings.address && (
              <li>
                {settings.maps_url ? (
                  <a href={settings.maps_url} target="_blank" rel="noopener noreferrer" className="flex gap-2 hover:text-white"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-300" />{settings.address}</a>
                ) : (
                  <span className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-300" />{settings.address}</span>
                )}
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-forest-200/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings.pharmacy_name}. All rights reserved.</p>
          <p>Product information is for general reference only and is not medical advice. Always consult a pharmacist or doctor.</p>
        </div>
      </div>
    </footer>
  )
}
