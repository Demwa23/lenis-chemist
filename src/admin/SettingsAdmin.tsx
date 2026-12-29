import { ImagePlus, Plus, Save, X } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Spinner } from '../components/States'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { removeImage, saveSettings, uploadImage } from '../lib/api'
import { publicImageUrl } from '../lib/supabase'
import { LogoMark } from '../components/Logo'
import type { SiteSettings } from '../lib/types'
import { PageHeader, Toggle, useToast } from './ui'

type Pair = Record<string, string>

export default function SettingsAdmin() {
  useDocumentTitle('Hospital details')
  const { settings, loading, reload } = useSettings()
  if (loading) return <div className="py-16 text-center text-brand-700"><Spinner className="mx-auto h-7 w-7" /></div>
  return <SettingsForm settings={settings} reload={reload} />
}

function SettingsForm({ settings, reload }: { settings: SiteSettings; reload: () => void }) {
  const toast = useToast()
  const [s, setS] = useState<SiteSettings>(settings)
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setS((prev) => ({ ...prev, [k]: v }))
  const text = (k: keyof SiteSettings, label: string, help?: string, area = false) => (
    <label className="block"><span className="label">{label}</span>
      {area ? <textarea className="input" rows={4} value={String(s[k] ?? '')} onChange={(e) => set(k, e.target.value as never)} />
        : <input className="input" value={String(s[k] ?? '')} onChange={(e) => set(k, e.target.value as never)} />}
      {help && <span className="mt-1 block text-xs text-slate-500">{help}</span>}
    </label>
  )

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!s.hospital_name.trim()) return toast('error', 'The hospital name is required.')
    const insurers = [...new Set(s.insurers.map((i) => i.trim()).filter(Boolean))]
    // Keep logos only for insurers still on the list.
    const insurer_logos = Object.fromEntries(insurers.filter((i) => s.insurer_logos[i]).map((i) => [i, s.insurer_logos[i]!]))
    setBusy(true)
    try {
      await saveSettings({
        ...s,
        opening_hours: s.opening_hours.filter((h) => h.label.trim()),
        visiting_hours: s.visiting_hours.filter((h) => h.label.trim()),
        stats: s.stats.filter((h) => h.label.trim()),
        insurers,
        insurer_logos,
        slot_minutes: Number(s.slot_minutes), booking_days_ahead: Number(s.booking_days_ahead),
      })
      if (settings.logo_path && settings.logo_path !== s.logo_path) await removeImage(settings.logo_path).catch(() => {})
      const kept = new Set(Object.values(insurer_logos))
      for (const old of Object.values(settings.insurer_logos)) if (!kept.has(old)) await removeImage(old).catch(() => {})
      toast('success', 'Hospital details saved')
      reload()
    } catch (err) { toast('error', (err as Error).message) } finally { setBusy(false) }
  }

  return (
    <form onSubmit={submit}>
      <PageHeader title="Hospital details" description="Name, contacts, hours and booking rules shown across the website."
        actions={<button type="submit" className="btn-primary" disabled={busy}>{busy ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} Save changes</button>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Identity">
          <LogoField path={s.logo_path} hasName={s.logo_has_name} onChange={(logo_path) => set('logo_path', logo_path)} onHasName={(v) => set('logo_has_name', v)} />
          {text('hospital_name', 'Hospital name', 'The last word is shown in small capitals under the logo, e.g. “Hospital”.')}
          {text('tagline', 'Tagline')}
          {text('licence', 'Licence / registration line', 'Shown in the footer.')}
          {text('announcement', 'Announcement banner', 'Shown at the top of every page. Leave empty to hide.')}
        </Section>
        <Section title="Contacts">
          {text('phone', 'Reception phone')}
          {text('emergency_phone', 'Emergency phone (24/7)')}
          {text('ambulance_phone', 'Ambulance phone')}
          {text('whatsapp', 'WhatsApp number')}
          {text('email', 'Email')}
          {text('address', 'Address')}
          {text('maps_url', 'Google Maps link', 'Opens when visitors tap “Directions”.')}
          {text('maps_embed_query', 'Map search text', 'What to show on the Contact page map, e.g. the hospital name and town.')}
        </Section>
        <Section title="About">
          {text('about', 'About the hospital', undefined, true)}
          {text('mission', 'Mission')}
          {text('vision', 'Vision')}
          <PairList label="Key numbers" rows={s.stats as unknown as Pair[]} keys={['value', 'label']} placeholders={['120+', 'Inpatient beds']} onChange={(v) => set('stats', v as never)} />
        </Section>
        <Section title="Hours">
          <PairList label="Opening hours" rows={s.opening_hours as unknown as Pair[]} keys={['label', 'hours']} placeholders={['Outpatient', 'Mon–Fri 8am–8pm']} onChange={(v) => set('opening_hours', v as never)} />
          <PairList label="Visiting hours" rows={s.visiting_hours as unknown as Pair[]} keys={['label', 'hours']} placeholders={['Evening', '5pm – 7:30pm']} onChange={(v) => set('visiting_hours', v as never)} />
        </Section>
        <Section title="Insurance">
          <InsurerList names={s.insurers} logos={s.insurer_logos} onChange={(insurers, insurer_logos) => setS((prev) => ({ ...prev, insurers, insurer_logos }))} />
        </Section>
        <Section title="Online booking">
          <div className="rounded-xl bg-mist p-4"><Toggle checked={s.booking_enabled} onChange={(v) => set('booking_enabled', v)} label="Accept online bookings" description="Switch off to ask patients to call instead." /></div>
          <label className="block"><span className="label">Appointment length (minutes)</span><input type="number" min={10} max={120} step={5} className="input" value={s.slot_minutes} onChange={(e) => set('slot_minutes', Number(e.target.value))} /></label>
          <label className="block"><span className="label">How many days ahead patients can book</span><input type="number" min={1} max={180} className="input" value={s.booking_days_ahead} onChange={(e) => set('booking_days_ahead', Number(e.target.value))} /></label>
        </Section>
      </div>
    </form>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="card space-y-4 p-6"><h2 className="text-lg font-bold text-brand-950">{title}</h2>{children}</section>
}

function PairList({ label, rows, keys, placeholders, onChange }: { label: string; rows: Pair[]; keys: [string, string]; placeholders: [string, string]; onChange: (v: Pair[]) => void }) {
  const update = (i: number, k: string, v: string) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)))
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="flex gap-2">
            <input className="input w-2/5" value={r[keys[0]] ?? ''} placeholder={placeholders[0]} onChange={(e) => update(i, keys[0], e.target.value)} aria-label={keys[0]} />
            <input className="input flex-1" value={r[keys[1]] ?? ''} placeholder={placeholders[1]} onChange={(e) => update(i, keys[1], e.target.value)} aria-label={keys[1]} />
            <button type="button" className="btn-ghost btn-sm text-red-600" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label="Remove"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
      <button type="button" className="btn-secondary btn-sm mt-2" onClick={() => onChange([...rows, { [keys[0]]: '', [keys[1]]: '' }])}><Plus className="h-4 w-4" /> Add row</button>
    </fieldset>
  )
}

function LogoField({ path, hasName, onChange, onHasName }: { path: string | null; hasName: boolean; onChange: (p: string | null) => void; onHasName: (v: boolean) => void }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const url = publicImageUrl(path)
  async function upload(file?: File) {
    if (!file) return
    setBusy(true)
    try {
      onChange(await uploadImage('branding', file, { keepSmallOriginal: true, maxSize: 600 }))
      toast('success', 'Logo uploaded. Click “Save changes” to use it on the website.')
    } catch (e) { toast('error', (e as Error).message) } finally { setBusy(false) }
  }
  return (
    <div>
      <span className="label">Logo</span>
      <div className="flex items-center gap-4">
        <div className="flex h-20 min-w-20 items-center justify-center rounded-2xl border border-slate-200 bg-mist px-3">
          {url ? <img src={url} alt="Hospital logo" className="h-14 w-auto max-w-[180px] object-contain" /> : <LogoMark className="h-12 w-12" />}
        </div>
        <div className="flex flex-col gap-2">
          <label className={`btn-secondary btn-sm ${busy ? 'pointer-events-none opacity-60' : ''}`}>
            {busy ? <Spinner className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />} {url ? 'Replace logo' : 'Upload logo'}
            <input type="file" accept="image/png,image/webp,image/jpeg" className="sr-only" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          {url && <button type="button" className="btn-ghost btn-sm text-red-600" onClick={() => onChange(null)}>Use the built-in logo</button>}
        </div>
      </div>
      <span className="mt-1 block text-xs text-slate-500">A square PNG with a transparent background works best. It is also used as the browser tab icon.</span>
      {url && (
        <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={hasName} onChange={(e) => onHasName(e.target.checked)} className="h-4 w-4 accent-brand-700" />
          My logo already includes the hospital name (hide the name next to it)
        </label>
      )}
    </div>
  )
}

function InsurerList({ names, logos, onChange }: { names: string[]; logos: Record<string, string>; onChange: (names: string[], logos: Record<string, string>) => void }) {
  const toast = useToast()
  const [uploading, setUploading] = useState<number | null>(null)
  const rename = (i: number, name: string) => {
    const next = { ...logos }
    const old = names[i]!
    if (next[old] && !names.some((n, j) => j !== i && n === old)) { next[name] = next[old]!; delete next[old] }
    onChange(names.map((n, j) => (j === i ? name : n)), next)
  }
  const setLogo = (name: string, path: string | null) => {
    const next = { ...logos }
    if (path) next[name] = path
    else delete next[name]
    onChange(names, next)
  }
  async function upload(i: number, file?: File) {
    const name = names[i]?.trim()
    if (!file) return
    if (!name) return toast('error', 'Type the insurer’s name first, then add its logo.')
    setUploading(i)
    try {
      setLogo(names[i]!, await uploadImage('insurers', file, { keepSmallOriginal: true, maxSize: 400 }))
      toast('success', `${name} logo added. Click “Save changes” to publish it.`)
    } catch (e) { toast('error', (e as Error).message) } finally { setUploading(null) }
  }
  return (
    <fieldset>
      <legend className="label">Insurers and schemes accepted</legend>
      <div className="space-y-2">
        {names.map((n, i) => {
          const url = publicImageUrl(logos[n])
          return (
            <div key={i} className="flex items-center gap-2">
              <span className="flex h-11 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white">
                {url ? <img src={url} alt={`${n} logo`} className="h-8 w-auto max-w-[72px] object-contain" /> : <span className="text-[10px] text-slate-400">No logo</span>}
              </span>
              <input className="input flex-1" value={n} placeholder="e.g. AAR" onChange={(e) => rename(i, e.target.value)} aria-label="Insurer name" />
              <label className={`btn-secondary btn-sm shrink-0 ${uploading !== null ? 'pointer-events-none opacity-60' : ''}`} title={url ? 'Replace logo' : 'Add logo'}>
                {uploading === i ? <Spinner className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />}<span className="hidden sm:inline">{url ? 'Replace' : 'Logo'}</span>
                <input type="file" accept="image/png,image/webp,image/jpeg" className="sr-only" onChange={(e) => { upload(i, e.target.files?.[0]); e.target.value = '' }} />
              </label>
              {url && <button type="button" className="btn-ghost btn-sm shrink-0" onClick={() => setLogo(n, null)} title="Remove logo">No logo</button>}
              <button type="button" className="btn-ghost btn-sm shrink-0 text-red-600" onClick={() => onChange(names.filter((_, j) => j !== i), logos)} aria-label={`Remove ${n}`}><X className="h-4 w-4" /></button>
            </div>
          )
        })}
      </div>
      <button type="button" className="btn-secondary btn-sm mt-2" onClick={() => onChange([...names, ''], logos)}><Plus className="h-4 w-4" /> Add insurer</button>
      <span className="mt-1 block text-xs text-slate-500">Insurers without a logo are shown by name. Use logo files the insurer has given you permission to use; a PNG with a transparent background looks best.</span>
    </fieldset>
  )
}
