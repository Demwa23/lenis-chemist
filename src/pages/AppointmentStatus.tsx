import { CalendarSearch, XCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Spinner } from '../components/States'
import { PageHero } from '../components/ui'
import { ConfirmDialog } from '../admin/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { cancelAppointment, lookupAppointment } from '../lib/api'
import { formatDate, formatTime } from '../lib/format'
import type { AppointmentLookup, AppointmentStatus as Status } from '../lib/types'

export const statusLabel: Record<Status, string> = {
  pending: 'Awaiting confirmation', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled', no_show: 'Missed',
}
export const statusTone: Record<Status, string> = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-600/20', confirmed: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
  completed: 'bg-brand-50 text-brand-800 ring-brand-600/20', cancelled: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  no_show: 'bg-red-50 text-red-700 ring-red-600/20',
}

export default function AppointmentStatus() {
  useDocumentTitle('Check my appointment')
  const [reference, setReference] = useState('')
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState<AppointmentLookup | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)

  async function lookup(e?: FormEvent) {
    e?.preventDefault()
    setError('')
    if (!reference.trim() || phone.replace(/\D/g, '').length < 9) return setError('Enter your booking reference and the phone number you booked with.')
    setBusy(true)
    try { setResult(await lookupAppointment(reference, phone)) } catch (err) { setError(err instanceof Error ? err.message : 'Lookup failed.') } finally { setBusy(false) }
  }

  async function cancel() {
    setBusy(true)
    try {
      const ok = await cancelAppointment(reference, phone)
      if (!ok) setError('This appointment can no longer be cancelled online. Please call reception.')
      setConfirmCancel(false)
      await lookup()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancellation failed.')
    } finally { setBusy(false) }
  }

  const canCancel = result && (result.status === 'pending' || result.status === 'confirmed')

  return (
    <>
      <PageHero eyebrow="Appointments" title="Check my appointment" intro="See the status of your booking, or cancel it if you can no longer come." crumbs={[{ label: 'Check my appointment' }]} />
      <section className="container-page grid max-w-5xl gap-8 py-14 md:grid-cols-2">
        <form onSubmit={lookup} className="card space-y-4 p-6 sm:p-8" noValidate>
          <label className="block"><span className="label">Booking reference</span><input className="input uppercase" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="APT-XXXXXX" /></label>
          <label className="block"><span className="label">Phone number used to book</span><input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="07XX XXX XXX" /></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? <Spinner className="h-4 w-4" /> : <CalendarSearch className="h-4 w-4" />} Find my booking</button>
        </form>
        <div>
          {result === undefined && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">Your booking details will appear here.<br /><Link to="/book" className="mt-3 inline-block font-semibold text-brand-700">Need to book instead?</Link></div>}
          {result === null && <div className="rounded-2xl bg-amber-50 p-6 text-sm text-amber-900">We couldn’t find a booking with that reference and phone number. Please check both and try again.</div>}
          {result && (
            <div className="card p-6 animate-fade-up sm:p-8">
              <div className="flex items-center justify-between">
                <p className="font-display text-xl font-extrabold text-brand-950">{result.reference}</p>
                <span className={`chip ring-1 ${statusTone[result.status]}`}>{statusLabel[result.status]}</span>
              </div>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-slate-500">Patient</dt><dd className="font-semibold">{result.patient_name}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">Date</dt><dd className="font-semibold">{formatDate(result.appointment_date, { weekday: 'long', day: 'numeric', month: 'long' })}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">Time</dt><dd className="font-semibold">{result.appointment_time ? formatTime(result.appointment_time) : 'To be confirmed'}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">Doctor</dt><dd className="font-semibold">{result.doctor_name ?? 'First available'}</dd></div>
                {result.department_name && <div className="flex justify-between"><dt className="text-slate-500">Department</dt><dd className="font-semibold">{result.department_name}</dd></div>}
              </dl>
              {canCancel && <button type="button" onClick={() => setConfirmCancel(true)} className="btn-ghost mt-6 text-red-700 hover:bg-red-50 hover:text-red-800"><XCircle className="h-4 w-4" /> Cancel this appointment</button>}
            </div>
          )}
        </div>
      </section>
      <ConfirmDialog open={confirmCancel} title="Cancel appointment?" message="Your time slot will be released for other patients. You can book again at any time." confirmLabel="Yes, cancel it" danger busy={busy} onConfirm={cancel} onCancel={() => setConfirmCancel(false)} />
    </>
  )
}
