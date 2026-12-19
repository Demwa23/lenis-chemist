import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { telLink, toWhatsAppNumber, whatsappLink } from '../lib/format'

export default function Contact() {
  const { settings } = useSettings()
  useDocumentTitle('Contact us', `Call, WhatsApp or visit ${settings.pharmacy_name}. Opening hours, location and directions.`)
  const tel = telLink(settings.phone)
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.pharmacy_name}, I have an enquiry.`)
  const [name, setName] = useState('')
  const [topic, setTopic] = useState('Product availability')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const canWhatsApp = Boolean(toWhatsAppNumber(settings.whatsapp))
  const canEmail = Boolean(settings.email)

  function compose(): string | null {
    if (!message.trim()) {
      setError('Please write your message first.')
      return null
    }
    setError('')
    return `Hello ${settings.pharmacy_name},\n\nTopic: ${topic}\n${message.trim()}\n\n${name.trim() ? `– ${name.trim()}` : ''}`
  }

  function sendWhatsApp(e: FormEvent) {
    e.preventDefault()
    const text = compose()
    if (!text) return
    const link = whatsappLink(settings.whatsapp, text)
    if (link) window.open(link, '_blank', 'noopener,noreferrer')
  }

  function sendEmail() {
    const text = compose()
    if (!text || !settings.email) return
    window.location.href = `mailto:${settings.email}?subject=${encodeURIComponent(`Enquiry: ${topic}`)}&body=${encodeURIComponent(text)}`
  }

  const embed = settings.maps_embed_query || settings.address
  const cards = [
    tel && { icon: Phone, title: 'Call us', value: settings.phone, href: tel, cta: 'Call now' },
    wa && { icon: MessageCircle, title: 'WhatsApp', value: 'Quick replies during opening hours', href: wa, cta: 'Start chat', external: true },
    settings.email && { icon: Mail, title: 'Email', value: settings.email, href: `mailto:${settings.email}`, cta: 'Send email' },
  ].filter(Boolean) as { icon: typeof Phone; title: string; value: string; href: string; cta: string; external?: boolean }[]

  return (
    <div className="container-page py-12 md:py-16">
      <header className="mb-10 max-w-2xl">
        <p className="eyebrow mb-3">Contact</p>
        <h1 className="text-4xl text-forest-950 sm:text-5xl">We're here to help</h1>
        <p className="mt-4 text-stone-600">Ask about a product, check availability or speak to a pharmacist. There's no obligation to buy.</p>
      </header>

      {cards.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {cards.map((c) => (
            <a key={c.title} href={c.href} target={c.external ? '_blank' : undefined} rel={c.external ? 'noopener noreferrer' : undefined} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-mint-100 text-forest-700"><c.icon className="h-5 w-5" /></span>
              <h2 className="mt-4 font-sans text-base font-semibold text-ink">{c.title}</h2>
              <p className="mt-1 text-sm break-all text-stone-600">{c.value}</p>
              <span className="mt-4 text-sm font-semibold text-forest-700 group-hover:text-forest-900">{c.cta} →</span>
            </a>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl bg-stone-50 p-5 text-sm text-stone-600">Contact details are being updated. Please visit us in store.</p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="card overflow-hidden">
          {embed ? (
            <iframe
              title="Pharmacy location map"
              src={`https://www.google.com/maps?q=${encodeURIComponent(embed)}&output=embed`}
              className="h-72 w-full border-0 sm:h-96"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="flex h-72 items-center justify-center bg-mint-50 text-sm text-stone-500">Map coming soon</div>
          )}
          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex gap-3 text-sm text-stone-700"><MapPin className="h-5 w-5 shrink-0 text-forest-600" />{settings.address || 'Address coming soon'}</p>
            {settings.maps_url && (
              <a href={settings.maps_url} target="_blank" rel="noopener noreferrer" className="btn-primary shrink-0"><Navigation className="h-4 w-4" /> Open in Google Maps</a>
            )}
          </div>
        </div>

        <div className="card p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-2xl text-forest-950"><Clock className="h-6 w-6 text-forest-600" /> Opening hours</h2>
          {settings.opening_hours.length ? (
            <dl className="mt-5 divide-y divide-stone-100">
              {settings.opening_hours.map((h) => (
                <div key={h.days} className="flex justify-between gap-4 py-3.5 text-sm">
                  <dt className="text-stone-600">{h.days}</dt>
                  <dd className="text-right font-semibold text-ink">{h.hours}</dd>
                </div>
              ))}
            </dl>
          ) : <p className="mt-4 text-sm text-stone-600">Please call us for current opening hours.</p>}
        </div>
      </div>

      {(canWhatsApp || canEmail) && (
        <section className="card mt-6 p-6 sm:p-10">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="text-3xl text-forest-950">General enquiries</h2>
              <p className="mt-3 leading-7 text-stone-600">Write your question below and send it to us on WhatsApp{canEmail ? ' or by email' : ''}. Your message goes directly from your phone or email app; nothing is stored on this website.</p>
              <p className="mt-4 rounded-2xl bg-rose-50 p-4 text-sm leading-6 text-rose-900">Please don't include prescriptions, ID numbers or detailed medical history. Bring prescriptions to the pharmacy in person.</p>
            </div>
            <form onSubmit={sendWhatsApp} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <label><span className="label">Your name (optional)</span><input value={name} onChange={(e) => setName(e.target.value)} className="input" autoComplete="given-name" /></label>
                <label>
                  <span className="label">Topic</span>
                  <select value={topic} onChange={(e) => setTopic(e.target.value)} className="input cursor-pointer">
                    <option>Product availability</option>
                    <option>Price enquiry</option>
                    <option>Speak to a pharmacist</option>
                    <option>Opening hours &amp; location</option>
                    <option>Other</option>
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="label">Message</span>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={5} className="input resize-y" placeholder="e.g. Do you have a 50 ml SPF 50 sunscreen in stock?" aria-invalid={Boolean(error)} aria-describedby={error ? 'msg-error' : undefined} />
              </label>
              {error && <p id="msg-error" className="text-sm text-red-700">{error}</p>}
              <div className="flex flex-col gap-3 sm:flex-row">
                {canWhatsApp && <button type="submit" className="btn-whatsapp flex-1"><MessageCircle className="h-4 w-4" /> Send via WhatsApp</button>}
                {canEmail && <button type="button" onClick={sendEmail} className="btn-secondary flex-1"><Send className="h-4 w-4" /> Send via email</button>}
              </div>
            </form>
          </div>
        </section>
      )}
    </div>
  )
}
