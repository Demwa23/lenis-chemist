import { ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { departmentIcons, DepartmentIcon } from '../components/Icon'
import { EmptyState, ErrorState, Spinner } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { deleteRow, listRows, removeImage, saveRow, uploadImage, type ContentTable } from '../lib/api'
import { dayNames, slugify } from '../lib/format'
import { publicImageUrl } from '../lib/supabase'
import type { ScheduleBlock } from '../lib/types'
import { ConfirmDialog, PageHeader, Toggle, useToast } from './ui'

type Row = Record<string, unknown> & { id: string }

export type Field =
  | { key: string; label: string; type: 'text' | 'textarea' | 'email' | 'date'; required?: boolean; help?: string; wide?: boolean; rows?: number }
  | { key: string; label: string; type: 'number' | 'money'; help?: string }
  | { key: string; label: string; type: 'slug'; from: string }
  | { key: string; label: string; type: 'toggle'; help?: string }
  | { key: string; label: string; type: 'select'; options: { value: string; label: string }[]; allowEmpty?: string }
  | { key: string; label: string; type: 'list'; help?: string }
  | { key: string; label: string; type: 'icon' }
  | { key: string; label: string; type: 'image'; folder: string }
  | { key: string; label: string; type: 'schedule' }

export interface ResourceConfig {
  table: ContentTable
  title: string
  description: string
  singular: string
  order: string
  fields: Field[]
  defaults: Record<string, unknown>
  /** Main list columns. */
  primary: (r: Row) => ReactNode
  secondary?: (r: Row) => ReactNode
  activeKey?: string
  searchKeys: string[]
}

export default function ResourceAdmin({ config, extraOptions }: { config: ResourceConfig; extraOptions?: ReactNode }) {
  const toast = useToast()
  const { data, error, loading, reload } = useAsync(() => listRows<Row>(config.table, config.order), [config.table])
  const [editing, setEditing] = useState<Row | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Row | null>(null)
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (data ?? []).filter((r) => !needle || config.searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(needle)))
  }, [data, q, config.searchKeys])

  async function toggleActive(r: Row) {
    if (!config.activeKey) return
    try {
      await saveRow(config.table, { [config.activeKey]: !r[config.activeKey] }, r.id)
      reload()
    } catch (e) { toast('error', (e as Error).message) }
  }

  async function confirmDelete() {
    if (!deleting) return
    setBusy(true)
    try {
      await deleteRow(config.table, deleting.id)
      for (const f of config.fields) if (f.type === 'image') await removeImage(deleting[f.key] as string)
      toast('success', `${config.singular} deleted`)
      setDeleting(null)
      reload()
    } catch (e) { toast('error', (e as Error).message) } finally { setBusy(false) }
  }

  return (
    <>
      <PageHeader title={config.title} description={config.description} actions={<button type="button" className="btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Add {config.singular.toLowerCase()}</button>} />
      {extraOptions}
      <label className="mb-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4">
        <Search className="h-4 w-4 text-slate-400" /><span className="sr-only">Search</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${config.title.toLowerCase()}`} className="h-11 w-full bg-transparent text-sm outline-none" />
      </label>
      {loading ? <div className="py-16 text-center text-brand-700"><Spinner className="mx-auto h-7 w-7" /></div> : error ? <ErrorState message={error.message} onRetry={reload} /> : rows.length === 0 ? (
        <EmptyState title={q ? 'Nothing matches your search' : `No ${config.title.toLowerCase()} yet`} message={q ? 'Try another word.' : `Add your first ${config.singular.toLowerCase()} to show it on the website.`}
          action={!q && <button type="button" className="btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Add {config.singular.toLowerCase()}</button>} />
      ) : (
        <ul className="card divide-y divide-slate-100">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
              <button type="button" onClick={() => setEditing(r)} className="min-w-0 flex-1 text-left">
                <div className="truncate font-semibold text-brand-950">{config.primary(r)}</div>
                {config.secondary && <div className="truncate text-xs text-slate-500">{config.secondary(r)}</div>}
              </button>
              {config.activeKey && (
                <button type="button" onClick={() => toggleActive(r)} className={`chip shrink-0 ring-1 ${r[config.activeKey] ? 'bg-emerald-50 text-emerald-800 ring-emerald-600/20' : 'bg-slate-100 text-slate-500 ring-slate-400/20'}`} title="Click to switch">
                  {r[config.activeKey] ? 'Visible' : 'Hidden'}
                </button>
              )}
              <button type="button" onClick={() => setEditing(r)} className="btn-ghost btn-sm" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
              <button type="button" onClick={() => setDeleting(r)} className="btn-ghost btn-sm text-red-600 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <Editor config={config} row={editing === 'new' ? null : editing} onClose={() => setEditing(null)}
          onSaved={() => { toast('success', `${config.singular} saved`); setEditing(null); reload() }} />
      )}
      <ConfirmDialog open={!!deleting} title={`Delete this ${config.singular.toLowerCase()}?`} message={<>“{deleting ? config.primary(deleting) : ''}” will be removed from the website. This can’t be undone.</>}
        confirmLabel="Delete" danger busy={busy} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </>
  )
}

function Editor({ config, row, onClose, onSaved }: { config: ResourceConfig; row: Row | null; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const base: Record<string, unknown> = { ...config.defaults }
    for (const f of config.fields) base[f.key] = row ? row[f.key] ?? config.defaults[f.key] ?? null : config.defaults[f.key] ?? null
    return base
  })
  const [slugTouched, setSlugTouched] = useState(!!row)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [uploaded, setUploaded] = useState<string[]>([])

  const set = (key: string, v: unknown) => setValues((prev) => {
    const next = { ...prev, [key]: v }
    for (const f of config.fields) if (f.type === 'slug' && f.from === key && !slugTouched) next[f.key] = slugify(String(v ?? ''))
    return next
  })

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    for (const f of config.fields) {
      if ('required' in f && f.required && !String(values[f.key] ?? '').trim()) return setError(`${f.label} is required.`)
      if (f.type === 'slug' && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(values[f.key] ?? ''))) return setError(`${f.label} may only use lowercase letters, numbers and dashes.`)
    }
    const payload: Record<string, unknown> = {}
    for (const f of config.fields) {
      let v = values[f.key]
      if (typeof v === 'string' && f.type !== 'textarea') v = v.trim()
      if ((f.type === 'number' || f.type === 'money') && v !== null && v !== '') v = Number(v)
      if (v === '' && f.type !== 'list') v = null
      payload[f.key] = v
    }
    setBusy(true)
    try {
      await saveRow(config.table, payload, row?.id)
      // Clean up a replaced photo.
      for (const f of config.fields) if (f.type === 'image' && row && row[f.key] && row[f.key] !== payload[f.key]) await removeImage(row[f.key] as string)
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    } finally { setBusy(false) }
  }

  async function close() {
    // Remove photos uploaded in this session that were not saved.
    for (const p of uploaded) if (!row || row[config.fields.find((f) => f.type === 'image')!.key] !== p) await removeImage(p).catch(() => {})
    onClose()
  }

  async function upload(key: string, folder: string, file: File | undefined) {
    if (!file) return
    setBusy(true)
    try {
      const path = await uploadImage(folder, file)
      setUploaded((u) => [...u, path])
      set(key, path)
    } catch (e) { toast('error', (e as Error).message) } finally { setBusy(false) }
  }

  return (
    <div className="fixed inset-0 z-[65] flex justify-end bg-brand-950/40 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true" aria-label={`Edit ${config.singular}`}>
      <form onSubmit={submit} className="flex h-full w-full max-w-2xl flex-col bg-white shadow-lift" noValidate>
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-xl font-bold text-brand-950">{row ? `Edit ${config.singular.toLowerCase()}` : `New ${config.singular.toLowerCase()}`}</h2>
          <button type="button" onClick={close} className="btn-ghost btn-sm" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          {config.fields.map((f) => <FieldInput key={f.key} field={f} value={values[f.key]} onChange={(v) => { if (f.type === 'slug') setSlugTouched(true); set(f.key, v) }} onUpload={upload} busy={busy} />)}
        </div>
        <div className="border-t border-slate-100 px-6 py-4">
          {error && <p role="alert" className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={close} className="btn-secondary" disabled={busy}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Save</button>
          </div>
        </div>
      </form>
    </div>
  )
}

function FieldInput({ field: f, value, onChange, onUpload, busy }: { field: Field; value: unknown; onChange: (v: unknown) => void; onUpload: (key: string, folder: string, file?: File) => void; busy: boolean }) {
  const str = value == null ? '' : String(value)
  switch (f.type) {
    case 'text': case 'email': case 'date':
      return <label className="block"><span className="label">{f.label}{f.required && ' *'}</span><input type={f.type} className="input" value={str} onChange={(e) => onChange(e.target.value)} />{f.help && <Help>{f.help}</Help>}</label>
    case 'textarea':
      return <label className="block"><span className="label">{f.label}{f.required && ' *'}</span><textarea className="input" rows={f.rows ?? 4} value={str} onChange={(e) => onChange(e.target.value)} />{f.help && <Help>{f.help}</Help>}</label>
    case 'number': case 'money':
      return <label className="block"><span className="label">{f.label}</span><div className="relative">{f.type === 'money' && <span className="absolute top-1/2 left-4 -translate-y-1/2 text-sm text-slate-400">KSh</span>}<input type="number" min={0} step={f.type === 'money' ? '0.01' : '1'} className={`input ${f.type === 'money' ? 'pl-14' : ''}`} value={str} onChange={(e) => onChange(e.target.value)} /></div>{f.help && <Help>{f.help}</Help>}</label>
    case 'slug':
      return <label className="block"><span className="label">{f.label}</span><input className="input font-mono text-xs" value={str} onChange={(e) => onChange(slugify(e.target.value))} /><Help>Used in the page address. Lowercase letters, numbers and dashes.</Help></label>
    case 'toggle':
      return <div className="rounded-xl bg-mist p-4"><Toggle checked={!!value} onChange={onChange} label={f.label} description={f.help} /></div>
    case 'select':
      return <label className="block"><span className="label">{f.label}</span><select className="input" value={str} onChange={(e) => onChange(e.target.value || null)}>{f.allowEmpty && <option value="">{f.allowEmpty}</option>}{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
    case 'list': {
      const list = Array.isArray(value) ? (value as string[]) : []
      return <label className="block"><span className="label">{f.label}</span><textarea className="input" rows={4} value={list.join('\n')} onChange={(e) => onChange(e.target.value.split('\n').map((s) => s.trimStart()).filter((s, i, a) => s || i === a.length - 1))} /><Help>{f.help ?? 'One per line.'}</Help></label>
    }
    case 'icon':
      return (
        <fieldset><legend className="label">{f.label}</legend>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-11">
            {Object.keys(departmentIcons).map((k) => (
              <button key={k} type="button" title={k} onClick={() => onChange(k)} className={`flex aspect-square items-center justify-center rounded-xl border-2 ${value === k ? 'border-brand-600 bg-brand-50 text-brand-800' : 'border-slate-200 text-slate-500 hover:border-brand-300'}`}><DepartmentIcon name={k} className="h-5 w-5" /></button>
            ))}
          </div>
        </fieldset>
      )
    case 'image': {
      const url = publicImageUrl(str)
      return (
        <div><span className="label">{f.label}</span>
          <div className="flex items-center gap-4">
            {url ? <img src={url} alt="" className="h-24 w-24 rounded-2xl object-cover" /> : <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><ImagePlus className="h-6 w-6" /></div>}
            <div className="flex flex-col gap-2">
              <label className={`btn-secondary btn-sm ${busy ? 'pointer-events-none opacity-60' : ''}`}>
                <ImagePlus className="h-4 w-4" /> {url ? 'Replace photo' : 'Upload photo'}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => { onUpload(f.key, f.folder, e.target.files?.[0]); e.target.value = '' }} />
              </label>
              {url && <button type="button" className="btn-ghost btn-sm text-red-600" onClick={() => onChange(null)}>Remove</button>}
            </div>
          </div>
        </div>
      )
    }
    case 'schedule':
      return <ScheduleEditor value={Array.isArray(value) ? (value as ScheduleBlock[]) : []} onChange={onChange} label={f.label} />
  }
}

const Help = ({ children }: { children: ReactNode }) => <span className="mt-1 block text-xs text-slate-500">{children}</span>

function ScheduleEditor({ value, onChange, label }: { value: ScheduleBlock[]; onChange: (v: ScheduleBlock[]) => void; label: string }) {
  const update = (i: number, patch: Partial<ScheduleBlock>) => onChange(value.map((b, j) => (j === i ? { ...b, ...patch } : b)))
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="space-y-2">
        {value.map((b, i) => (
          <div key={i} className="flex items-center gap-2">
            <select className="input flex-1" value={b.day} onChange={(e) => update(i, { day: Number(e.target.value) })} aria-label="Day">
              {[1, 2, 3, 4, 5, 6, 0].map((d) => <option key={d} value={d}>{dayNames[d]}</option>)}
            </select>
            <input type="time" className="input w-32" value={b.start} onChange={(e) => update(i, { start: e.target.value })} aria-label="From" />
            <span className="text-slate-400">–</span>
            <input type="time" className="input w-32" value={b.end} onChange={(e) => update(i, { end: e.target.value })} aria-label="To" />
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="btn-ghost btn-sm text-red-600" aria-label="Remove"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
      <button type="button" className="btn-secondary btn-sm mt-3" onClick={() => onChange([...value, { day: 1, start: '09:00', end: '13:00' }])}><Plus className="h-4 w-4" /> Add clinic hours</button>
      <Help>Patients can book times inside these hours. Add one row per day (or two for a split day).</Help>
    </fieldset>
  )
}
