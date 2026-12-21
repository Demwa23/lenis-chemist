import { Check, ChevronLeft, ChevronRight, Download, MessageCircle, Phone, Printer, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorState, Spinner } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { fetchAppointments, updateAppointment } from '../lib/api'
import { formatDate, formatTime, parseDate, telLink, toIsoDate, whatsappLink } from '../lib/format'
import type { Appointment, AppointmentStatus } from '../lib/types'
import { statusLabel, statusTone } from '../pages/AppointmentStatus'
import { PageHeader, useToast } from './ui'

const ranges = { day: 'Day', week: 'Next 7 days', month: 'Next 30 days' } as const
type Range = keyof typeof ranges
const addDays = (iso: string, n: number) => { const d = parseDate(iso); d.setDate(d.getDate() + n); return toIsoDate(d) }

export default function Appointments() {
  useDocumentTitle('Appointments')
  const toast = useToast()
  const { settings } = useSettings()
  const [params, setParams] = useSearchParams()
  const [start, setStart] = useState(toIsoDate(new Date()))
  const [range, setRange] = useState<Range>(params.get('status') ? 'month' : 'day')
  const status = (params.get('status') ?? '') as AppointmentStatus | ''
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Appointment | null>(null)
  const end = range === 'day' ? start : addDays(start, range === 'week' ? 6 : 29)
  const { data, error, loading, reload } = useAsync(() => fetchAppointments(start, end), [start, end])

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (data ?? []).filter((a) => (!status || a.status === status) && (!needle || `${a.patient_name} ${a.phone} ${a.reference} ${a.doctor?.name ?? ''}`.toLowerCase().includes(needle)))
  }, [data, status, q])

  async function setStatus(a: Appointment, s: AppointmentStatus) {
    try {
      await updateAppointment(a.id, { status: s })
      toast('success', `${a.reference} marked ${statusLabel[s].toLowerCase()}`)
      if (open?.id === a.id) setOpen({ ...a, status: s })
      reload()
    } catch (e) { toast('error', (e as Error).message) }
  }

  function exportCsv() {
    const cols = ['reference', 'appointment_date', 'appointment_time', 'status', 'patient_name', 'phone', 'email', 'doctor', 'department', 'payment_method', 'reason'] as const
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = [cols.join(','), ...rows.map((a) => cols.map((c) => esc(c === 'doctor' ? a.doctor?.name : c === 'department' ? a.department?.name : a[c])).join(','))]
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }))
    Object.assign(document.createElement('a'), { href: url, download: `appointments-${start}-to-${end}.csv` }).click()
    URL.revokeObjectURL(url)
  }

  const step = range === 'day' ? 1 : range === 'week' ? 7 : 30

  return (
    <>
      <PageHeader title="Appointments" description="Confirm, complete or cancel bookings made on the website."
        actions={<><button type="button" className="btn-secondary btn-sm" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</button><button type="button" className="btn-secondary btn-sm" onClick={exportCsv} disabled={!rows.length}><Download className="h-4 w-4" /> Export CSV</button></>} />

      <div className="card mb-4 flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-1">
          <button type="button" className="btn-ghost btn-sm" onClick={() => setStart(addDays(start, -step))} aria-label="Previous"><ChevronLeft className="h-4 w-4" /></button>
          <input type="date" value={start} onChange={(e) => e.target.value && setStart(e.target.value)} className="input w-40 py-2" aria-label="Start date" />
          <button type="button" className="btn-ghost btn-sm" onClick={() => setStart(addDays(start, step))} aria-label="Next"><ChevronRight className="h-4 w-4" /></button>
          <button type="button" className="btn-ghost btn-sm" onClick={() => setStart(toIsoDate(new Date()))}>Today</button>
        </div>
        <select value={range} onChange={(e) => setRange(e.target.value as Range)} className="input py-2 lg:w-40" aria-label="Range">
          {Object.entries(ranges).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={status} onChange={(e) => { const n = new URLSearchParams(params); if (e.target.value) n.set('status', e.target.value); else n.delete('status'); setParams(n, { replace: true }) }} className="input py-2 lg:w-48" aria-label="Status">
          <option value="">All statuses</option>
          {Object.entries(statusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3"><Search className="h-4 w-4 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, phone or reference" className="h-10 w-full bg-transparent text-sm outline-none" aria-label="Search" /></label>
      </div>

      {loading ? <div className="py-16 text-center text-brand-700"><Spinner className="mx-auto h-7 w-7" /></div> : error ? <ErrorState message={error.message} onRetry={reload} /> : rows.length === 0 ? (
        <EmptyState title="No appointments" message={`Nothing ${status ? statusLabel[status].toLowerCase() : 'booked'} for ${range === 'day' ? formatDate(start) : `${formatDate(start)} – ${formatDate(end)}`}.`} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs text-slate-500"><tr><th className="px-4 py-3 font-semibold">When</th><th className="px-4 py-3 font-semibold">Patient</th><th className="px-4 py-3 font-semibold">Doctor</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 text-right font-semibold">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((a) => (
                <tr key={a.id} className="hover:bg-mist/60">
                  <td className="px-4 py-3"><button type="button" onClick={() => setOpen(a)} className="text-left"><span className="block font-semibold text-brand-950">{a.appointment_time ? formatTime(a.appointment_time) : 'Any time'}</span><span className="text-xs text-slate-500">{formatDate(a.appointment_date, { weekday: 'short', day: 'numeric', month: 'short' })}</span></button></td>
                  <td className="px-4 py-3"><button type="button" onClick={() => setOpen(a)} className="text-left"><span className="block font-semibold text-brand-950">{a.patient_name}</span><span className="text-xs text-slate-500">{a.phone} · {a.reference}</span></button></td>
                  <td className="px-4 py-3"><span className="block">{a.doctor?.name ?? 'First available'}</span><span className="text-xs text-slate-500">{a.department?.name}</span></td>
                  <td className="px-4 py-3"><span className={`chip ring-1 ${statusTone[a.status]}`}>{statusLabel[a.status]}</span></td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {a.status === 'pending' && <button type="button" className="btn-primary btn-sm" onClick={() => setStatus(a, 'confirmed')}><Check className="h-3.5 w-3.5" /> Confirm</button>}
                    {a.status === 'confirmed' && <button type="button" className="btn-secondary btn-sm" onClick={() => setStatus(a, 'completed')}>Mark seen</button>}
                    <button type="button" className="btn-ghost btn-sm" onClick={() => setOpen(a)}>Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open && <Details a={open} hospital={settings.hospital_name} onClose={() => setOpen(null)} onStatus={(s) => setStatus(open, s)} onSaved={reload} />}
    </>
  )
}

function Details({ a, hospital, onClose, onStatus, onSaved }: { a: Appointment; hospital: string; onClose: () => void; onStatus: (s: AppointmentStatus) => void; onSaved: () => void }) {
  const toast = useToast()
  const [notes, setNotes] = useState(a.staff_notes ?? '')
  const [busy, setBusy] = useState(false)
  const when = `${formatDate(a.appointment_date, { weekday: 'long', day: 'numeric', month: 'long' })}${a.appointment_time ? ` at ${formatTime(a.appointment_time)}` : ''}`
  const wa = whatsappLink(a.phone, `Hello ${a.patient_name.split(' ')[0]}, this is ${hospital}. Your appointment (${a.reference}) ${a.doctor ? `with ${a.doctor.name} ` : ''}on ${when} is confirmed. Please arrive 15 minutes early with your ID and insurance card.`)
  async function saveNotes() {
    setBusy(true)
    try { await updateAppointment(a.id, { staff_notes: notes.trim() || null }); toast('success', 'Notes saved'); onSaved() } catch (e) { toast('error', (e as Error).message) } finally { setBusy(false) }
  }
  const rows: [string, string | null | undefined][] = [
    ['Reference', a.reference], ['When', when], ['Doctor', a.doctor?.name ?? 'First available'], ['Department', a.department?.name],
    ['Phone', a.phone], ['Email', a.email], ['Date of birth', a.date_of_birth ? formatDate(a.date_of_birth) : null], ['Gender', a.gender],
    ['Visit', a.is_new_patient ? 'First visit' : 'Returning patient'], ['Payment', a.payment_method], ['Booked', new Date(a.created_at).toLocaleString('en-KE')],
  ]
  return (
    <div className="fixed inset-0 z-[65] flex justify-end bg-brand-950/40 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true" aria-label="Appointment details" onClick={onClose}>
      <div className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div><h2 className="text-2xl font-extrabold text-brand-950">{a.patient_name}</h2><span className={`chip mt-2 ring-1 ${statusTone[a.status]}`}>{statusLabel[a.status]}</span></div>
          <button type="button" onClick={onClose} className="btn-ghost btn-sm" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-5 flex gap-2">
          <a href={telLink(a.phone) ?? '#'} className="btn-secondary btn-sm"><Phone className="h-4 w-4" /> Call</a>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp btn-sm"><MessageCircle className="h-4 w-4" /> Send confirmation</a>}
        </div>
        <dl className="mt-6 divide-y divide-slate-100 text-sm">
          {rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
        </dl>
        {a.reason && <div className="mt-4 rounded-xl bg-mist p-4 text-sm"><p className="text-xs font-semibold text-slate-500">Reason for visit</p><p className="mt-1 whitespace-pre-line">{a.reason}</p></div>}
        <label className="mt-5 block"><span className="label">Staff notes (private)</span><textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        <button type="button" className="btn-secondary btn-sm mt-2 self-start" onClick={saveNotes} disabled={busy}>Save notes</button>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-8">
          {(['confirmed', 'completed', 'no_show', 'cancelled'] as AppointmentStatus[]).filter((s) => s !== a.status).map((s) => (
            <button key={s} type="button" onClick={() => onStatus(s)} className={s === 'cancelled' || s === 'no_show' ? 'btn-ghost btn-sm text-red-700 hover:bg-red-50' : 'btn-primary btn-sm'}>Mark {statusLabel[s].toLowerCase()}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
