import { Plus, Save, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { ErrorState, Spinner } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { fetchSettings, saveSettings } from '../lib/api'
import { toWhatsAppNumber } from '../lib/format'
import type { SiteSettings } from '../lib/types'
import { PageHeader, useToast } from './ui'

export default function SettingsAdmin() {
  useDocumentTitle('Pharmacy details')
  const toast = useToast()
  const { reload: reloadPublic } = useSettings()
  const { data, error, loading, reload } = useAsync(fetchSettings)
  const [form, setForm] = useState<SiteSettings | null>(null)
  const [saving, setSaving] = useState(false)
  const [errs, setErrs] = useState<Record<string, string>>({})

  useEffect(() => { if (data) setForm(data) }, [data])

  if (error) return <ErrorState message={error.message} onRetry={reload} />
  if (loading || !form) return <div className="flex justify-center py-20 text-forest-700"><Spinner className="h-8 w-8" /></div>

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setForm((f) => (f ? { ...f, [k]: v } : f))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!form) return
    const x: Record<string, string> = {}
    if (!form.pharmacy_name.trim()) x.pharmacy_name = 'Enter the pharmacy name.'
    if (form.whatsapp && !toWhatsAppNumber(form.whatsapp)) x.whatsapp = 'Enter a valid number, e.g. 0712 345 678 or 254712345678.'
    if (form.maps_url && !/^https:\/\//.test(form.maps_url)) x.maps_url = 'Paste the full link starting with https://'
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) x.email = 'Enter a valid email address.'
    setErrs(x)
    if (Object.keys(x).length) return
    setSaving(true)
    try {
      await saveSettings({ ...form, opening_hours: form.opening_hours.filter((h) => h.days.trim() && h.hours.trim()) })
      toast('success', 'Pharmacy details saved.')
      reloadPublic()
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  const field = (k: keyof SiteSettings, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <label className="block">
      <span className="label">{label}</span>
      <input value={(form[k] as string) ?? ''} onChange={(e) => set(k, e.target.value as never)} className="input" aria-invalid={Boolean(errs[k])} {...props} />
      {errs[k] ? <span className="mt-1 block text-xs text-red-700">{errs[k]}</span> : hint && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
    </label>
  )

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title="Pharmacy details" description="Shown in the header, footer, contact page and enquiry buttons." actions={<button type="submit" disabled={saving} className="btn-primary">{saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} Save</button>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-sans text-base font-semibold text-ink">Pharmacy</h2>
          {field('pharmacy_name', 'Pharmacy name *')}
          {field('tagline', 'Tagline', { placeholder: 'Your trusted neighbourhood pharmacy' })}
          {field('ppb_licence', 'PPB licence number (optional)', {}, 'Shown in the footer if provided.')}
        </section>
        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-sans text-base font-semibold text-ink">Contact</h2>
          {field('phone', 'Telephone', { inputMode: 'tel', placeholder: '+254 712 345 678' })}
          {field('whatsapp', 'WhatsApp number', { inputMode: 'tel', placeholder: '0712 345 678' }, 'Used for every “Enquire on WhatsApp” button.')}
          {field('email', 'Email', { type: 'email', placeholder: 'hello@example.co.ke' })}
        </section>
        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-sans text-base font-semibold text-ink">Location</h2>
          {field('address', 'Physical address', { placeholder: 'Building, street, town' })}
          {field('maps_url', 'Google Maps link', { type: 'url', placeholder: 'https://maps.app.goo.gl/…' }, 'In Google Maps, find your pharmacy → Share → Copy link.')}
          {field('maps_embed_query', 'Map search text', { placeholder: 'Lenis Chemist, Moi Avenue, Nairobi' }, 'What the embedded map should search for. Leave blank to use the address.')}
        </section>
        <section className="card p-5 sm:p-6">
          <h2 className="mb-4 font-sans text-base font-semibold text-ink">Opening hours</h2>
          <div className="space-y-2">
            {form.opening_hours.map((h, i) => (
              <div key={i} className="flex gap-2">
                <input value={h.days} onChange={(e) => set('opening_hours', form.opening_hours.map((x, j) => (j === i ? { ...x, days: e.target.value } : x)))} className="input" placeholder="Monday – Friday" aria-label="Days" />
                <input value={h.hours} onChange={(e) => set('opening_hours', form.opening_hours.map((x, j) => (j === i ? { ...x, hours: e.target.value } : x)))} className="input" placeholder="8:00 am – 9:00 pm" aria-label="Hours" />
                <button type="button" onClick={() => set('opening_hours', form.opening_hours.filter((_, j) => j !== i))} className="btn-ghost shrink-0" aria-label="Remove row"><X className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => set('opening_hours', [...form.opening_hours, { days: '', hours: '' }])} className="btn-secondary btn-sm mt-3"><Plus className="h-3.5 w-3.5" /> Add row</button>
        </section>
      </div>
    </form>
  )
}
