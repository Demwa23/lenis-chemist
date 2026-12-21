import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send, Siren } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Spinner } from '../components/States'
import { PageHero } from '../components/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { sendMessage } from '../lib/api'
import { telLink, whatsappLink } from '../lib/format'
import type { MessageKind } from '../lib/types'

const kinds: { v: MessageKind; l: string }[] = [
  { v: 'enquiry', l: 'General enquiry' }, { v: 'feedback', l: 'Feedback' }, { v: 'compliment', l: 'Compliment' }, { v: 'complaint', l: 'Complaint' },
]

export default function Contact() {
  useDocumentTitle('Contact us')
  const { settings } = useSettings()
  const [form, setForm] = useState({ kind: 'enquiry' as MessageKind, name: '', phone: '', email: '', subject: '', body: '' })
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.hospital_name}, I have an enquiry.`)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.name.trim() || !form.body.trim()) return setError('Please add your name and a message.')
    if (!form.phone.trim() && !form.email.trim()) return setError('Please give a phone number or email so we can reply.')
    setBusy(true)
    try { await sendMessage(form); setSent(true) } catch (err) { setError(err instanceof Error ? err.message : 'Could not send.') } finally { setBusy(false) }
  }

  const cards = [
    { icon: Phone, t: 'Reception', v: settings.phone, href: telLink(settings.phone) },
    { icon: Siren, t: 'Emergency (24/7)', v: settings.emergency_phone, href: telLink(settings.emergency_phone) },
    { icon: MessageCircle, t: 'WhatsApp', v: settings.whatsapp, href: wa },
    { icon: Mail, t: 'Email', v: settings.email, href: settings.email ? `mailto:${settings.email}` : null },
  ].filter((c) => c.v)

  return (
    <>
      <PageHero eyebrow="Contact" title="We’re here to help" intro="Call, message or visit us. For feedback or complaints, use the form and our patient-experience team will respond within two working days." crumbs={[{ label: 'Contact' }]} />
      <section className="container-page py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <a key={c.t} href={c.href ?? '#'} target={c.href?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="card flex items-center gap-4 p-5 transition hover:shadow-lift">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><c.icon className="h-5 w-5" /></span>
              <span className="min-w-0"><span className="block text-xs text-slate-500">{c.t}</span><span className="block truncate font-bold text-brand-950">{c.v}</span></span>
            </a>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="card p-6 sm:p-8">
            {sent ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <h2 className="mt-4 text-2xl font-extrabold text-brand-950">Message sent</h2>
                <p className="mt-2 text-slate-600">Thank you. We’ll get back to you soon.</p>
                <button type="button" className="btn-secondary mt-6" onClick={() => { setSent(false); setForm({ ...form, subject: '', body: '' }) }}>Send another</button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4" noValidate>
                <h2 className="text-2xl font-extrabold text-brand-950">Send us a message</h2>
                <div className="flex flex-wrap gap-2">
                  {kinds.map((k) => <button key={k.v} type="button" onClick={() => setForm({ ...form, kind: k.v })} className={`chip py-2 ${form.kind === k.v ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-700'}`}>{k.l}</button>)}
                </div>
                <label className="block"><span className="label">Your name *</span><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" /></label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label><span className="label">Phone</span><input className="input" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" /></label>
                  <label><span className="label">Email</span><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label>
                </div>
                <label className="block"><span className="label">Subject</span><input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label>
                <label className="block"><span className="label">Message *</span><textarea className="input min-h-32" maxLength={4000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></label>
                <p className="text-xs text-slate-500">Please don’t share detailed medical information here. For urgent help, call {settings.emergency_phone}.</p>
                {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
                <button type="submit" disabled={busy} className="btn-primary">{busy ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />} Send message</button>
              </form>
            )}
          </div>
          <div className="space-y-4">
            {settings.maps_embed_query && (
              <iframe title="Map" className="h-80 w-full rounded-2xl border-0 lg:h-[420px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.maps_embed_query)}&output=embed`} />
            )}
            {settings.address && <p className="flex gap-3 rounded-2xl bg-mist p-5 text-sm text-slate-700"><MapPin className="h-5 w-5 shrink-0 text-brand-600" /><span>{settings.address}{settings.maps_url && <> · <a href={settings.maps_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline">Directions</a></>}</span></p>}
          </div>
        </div>
      </section>
    </>
  )
}
