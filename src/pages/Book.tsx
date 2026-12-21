import { ArrowLeft, ArrowRight, CalendarCheck, CalendarPlus, Check, CheckCircle2, Phone, Printer, UserRound } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DepartmentIcon } from '../components/Icon'
import { ErrorState, Spinner } from '../components/States'
import { DoctorAvatar } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'
import { bookAppointment, fetchBookedSlots, fetchDepartments, fetchDoctors } from '../lib/api'
import { dayShort, formatDate, formatPrice, formatTime, parseDate, telLink } from '../lib/format'
import { slotsFor, upcomingDays, worksOn } from '../lib/slots'
import type { BookingInput, Doctor } from '../lib/types'

const steps = ['Doctor', 'Date & time', 'Your details', 'Confirm']

const emptyPatient = { name: '', phone: '', email: '', dob: '', gender: '', new_patient: true, payment: 'Cash / M-Pesa', reason: '' }

export default function Book() {
  useDocumentTitle('Book an appointment', 'Book a hospital appointment online.')
  const { settings } = useSettings()
  const [params] = useSearchParams()
  const { data, error, loading, reload } = useAsync(() => Promise.all([fetchDepartments(), fetchDoctors()]))
  const [step, setStep] = useState(0)
  const [departmentId, setDepartmentId] = useState<string | null>(null)
  const [doctorId, setDoctorId] = useState<string | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [patient, setPatient] = useState(emptyPatient)
  const [consent, setConsent] = useState(false)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reference, setReference] = useState<string | null>(null)

  const departments = data?.[0] ?? []
  const doctors = data?.[1] ?? []
  const doctor = doctors.find((d) => d.id === doctorId) ?? null
  const department = departments.find((d) => d.id === departmentId) ?? null

  // Pre-select from ?doctor= or ?department= links.
  useEffect(() => {
    if (!data) return
    const docSlug = params.get('doctor')
    const depSlug = params.get('department')
    const d = docSlug ? data[1].find((x) => x.slug === docSlug) : null
    if (d) {
      setDoctorId(d.id)
      setDepartmentId(d.department_id)
      setStep(1)
    } else if (depSlug) {
      setDepartmentId(data[0].find((x) => x.slug === depSlug)?.id ?? null)
    }
  }, [data, params])

  // Bring the next step into view on phones.
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }) }, [step])

  const days = useMemo(() => upcomingDays(Math.min(settings.booking_days_ahead, 60)), [settings.booking_days_ahead])
  const taken = useAsync(() => (doctor && date ? fetchBookedSlots(doctor.id, date) : Promise.resolve([])), [doctor?.id, date])
  const slots = doctor && date ? slotsFor(doctor, date, settings.slot_minutes, taken.data ?? []) : []

  const doctorChoices = doctors.filter((d) => d.accepts_bookings && (!departmentId || d.department_id === departmentId))
  const isOpenDay = (iso: string) => (doctor ? worksOn(doctor.schedule, parseDate(iso)) : true)

  function pickDoctor(d: Doctor | null) {
    setDoctorId(d?.id ?? null)
    if (d) setDepartmentId(d.department_id)
    setDate(null)
    setTime(null)
    setStep(1)
  }

  function submitDetails(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    if (patient.name.trim().length < 2) return setFormError('Please enter the patient’s full name.')
    if (patient.phone.replace(/\D/g, '').length < 9) return setFormError('Please enter a valid phone number so we can confirm your booking.')
    if (patient.email && !/^\S+@\S+\.\S+$/.test(patient.email)) return setFormError('That email address doesn’t look right.')
    if (!consent) return setFormError('Please agree to us storing your details to manage this appointment.')
    setStep(3)
  }

  async function confirm() {
    if (!date) return
    setBusy(true)
    setFormError('')
    const input: BookingInput = { department_id: departmentId, doctor_id: doctorId, date, time, ...patient }
    try {
      setReference(await bookAppointment(input))
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Booking failed. Please try again or call us.')
      if (e instanceof Error && /taken/i.test(e.message)) { setTime(null); taken.reload(); setStep(1) }
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center text-brand-700"><Spinner className="h-7 w-7" /></div>
  if (error) return <div className="container-page py-14"><ErrorState message={error.message} onRetry={reload} /></div>

  if (!settings.booking_enabled) {
    return (
      <div className="container-page max-w-xl py-20 text-center">
        <h1 className="text-3xl font-extrabold text-brand-950">Online booking is paused</h1>
        <p className="mt-3 text-slate-600">Please call reception to book your appointment.</p>
        {settings.phone && <a href={telLink(settings.phone)!} className="btn-primary mt-6"><Phone className="h-4 w-4" /> {settings.phone}</a>}
      </div>
    )
  }

  if (reference) return <Success reference={reference} doctor={doctor} departmentName={department?.name} date={date!} time={time} hospital={settings.hospital_name} address={settings.address} />

  return (
    <div className="bg-mist">
      <div className="container-page max-w-4xl py-10 sm:py-14">
        <p className="eyebrow">Online booking</p>
        <h1 className="mt-2 text-3xl font-extrabold text-brand-950 sm:text-4xl">Book an appointment</h1>
        <p className="mt-2 text-slate-600">For emergencies, don’t book online: call <a className="font-semibold text-red-600" href={telLink(settings.emergency_phone) ?? '#'}>{settings.emergency_phone}</a> or come straight to casualty.</p>

        {/* Stepper */}
        <ol className="mt-8 grid grid-cols-4 gap-2">
          {steps.map((s, i) => (
            <li key={s}>
              <button type="button" disabled={i > step} onClick={() => setStep(i)} className="w-full text-left disabled:cursor-default">
                <span className={`block h-1.5 rounded-full ${i <= step ? 'bg-brand-600' : 'bg-slate-200'}`} />
                <span className={`mt-2 hidden text-xs font-semibold sm:block ${i === step ? 'text-brand-800' : 'text-slate-400'}`}>{i + 1}. {s}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="card mt-6 p-5 sm:p-8">
          {/* ---------- Step 1: department & doctor ---------- */}
          {step === 0 && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-brand-950">Which department do you need?</h2>
              <div className="no-scrollbar -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
                <button type="button" onClick={() => setDepartmentId(null)} className={`chip shrink-0 py-2 ${!departmentId ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>All</button>
                {departments.map((d) => (
                  <button key={d.id} type="button" onClick={() => setDepartmentId(d.id)} className={`chip shrink-0 py-2 ${departmentId === d.id ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                    <DepartmentIcon name={d.icon} className="h-3.5 w-3.5" /> {d.name}
                  </button>
                ))}
              </div>

              <h2 className="mt-8 text-xl font-bold text-brand-950">Choose a doctor</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {departmentId && (
                  <button type="button" onClick={() => pickDoctor(null)} className="flex items-center gap-4 rounded-2xl border-2 border-dashed border-slate-200 p-4 text-left transition hover:border-brand-400 hover:bg-brand-50">
                    <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><UserRound className="h-6 w-6" /></span>
                    <span><span className="block font-bold text-brand-950">No preference</span><span className="text-sm text-slate-500">First available doctor in {department?.name}</span></span>
                  </button>
                )}
                {doctorChoices.map((d) => (
                  <button key={d.id} type="button" onClick={() => pickDoctor(d)} className={`flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition hover:border-brand-400 hover:bg-brand-50 ${doctorId === d.id ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}>
                    <DoctorAvatar name={d.name} photo={d.photo_path} className="h-14 w-14 text-base" rounded="rounded-xl" />
                    <span className="min-w-0">
                      <span className="block truncate font-bold text-brand-950">{d.name}</span>
                      <span className="block truncate text-sm text-slate-500">{d.title}</span>
                      {d.consultation_fee != null && <span className="text-xs font-semibold text-brand-700">{formatPrice(d.consultation_fee)}</span>}
                    </span>
                  </button>
                ))}
              </div>
              {doctorChoices.length === 0 && !departmentId && <p className="mt-4 text-sm text-slate-500">Choose a department to continue.</p>}
            </div>
          )}

          {/* ---------- Step 2: date & time ---------- */}
          {step === 1 && (
            <div className="animate-fade-in">
              <Summary doctor={doctor} departmentName={department?.name} onChange={() => setStep(0)} />
              <h2 className="mt-6 text-xl font-bold text-brand-950">Pick a day</h2>
              <div className="no-scrollbar -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-2">
                {days.map((iso) => {
                  const d = parseDate(iso)
                  const open = isOpenDay(iso)
                  const active = date === iso
                  return (
                    <button key={iso} type="button" disabled={!open} onClick={() => { setDate(iso); setTime(null) }}
                      className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border-2 py-3 transition ${active ? 'border-brand-700 bg-brand-700 text-white' : open ? 'border-slate-200 hover:border-brand-400' : 'border-transparent bg-slate-50 text-slate-300'}`}>
                      <span className="text-[11px] font-semibold uppercase">{dayShort[d.getDay()]}</span>
                      <span className="mt-1 font-display text-xl font-extrabold">{d.getDate()}</span>
                      <span className="text-[10px]">{d.toLocaleDateString('en-KE', { month: 'short' })}</span>
                    </button>
                  )
                })}
              </div>

              {date && doctor && (
                <>
                  <h2 className="mt-6 text-xl font-bold text-brand-950">Pick a time</h2>
                  {taken.loading ? <div className="mt-4 text-brand-700"><Spinner /></div> : slots.length === 0 ? (
                    <p className="mt-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">No times left on this day. Please choose another day.</p>
                  ) : (
                    <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {slots.map((s) => (
                        <button key={s} type="button" onClick={() => setTime(s)} className={`rounded-xl border-2 py-2.5 text-sm font-semibold transition ${time === s ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-200 text-brand-950 hover:border-brand-400'}`}>
                          {formatTime(s)}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
              {date && !doctor && <p className="mt-5 rounded-xl bg-brand-50 p-4 text-sm text-brand-900">We’ll call you to confirm a time with the first available doctor on {formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}.</p>}

              <div className="mt-8 flex justify-between">
                <button type="button" onClick={() => setStep(0)} className="btn-ghost"><ArrowLeft className="h-4 w-4" /> Back</button>
                <button type="button" disabled={!date || (!!doctor && !time)} onClick={() => setStep(2)} className="btn-primary">Continue <ArrowRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}

          {/* ---------- Step 3: patient details ---------- */}
          {step === 2 && (
            <form onSubmit={submitDetails} className="animate-fade-in" noValidate>
              <h2 className="text-xl font-bold text-brand-950">Patient details</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2"><span className="label">Full name *</span><input className="input" value={patient.name} onChange={(e) => setPatient({ ...patient, name: e.target.value })} autoComplete="name" required /></label>
                <label><span className="label">Phone number *</span><input className="input" type="tel" value={patient.phone} onChange={(e) => setPatient({ ...patient, phone: e.target.value })} placeholder="07XX XXX XXX" autoComplete="tel" required /></label>
                <label><span className="label">Email (optional)</span><input className="input" type="email" value={patient.email} onChange={(e) => setPatient({ ...patient, email: e.target.value })} autoComplete="email" /></label>
                <label><span className="label">Date of birth</span><input className="input" type="date" value={patient.dob} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setPatient({ ...patient, dob: e.target.value })} /></label>
                <label><span className="label">Gender</span>
                  <select className="input" value={patient.gender} onChange={(e) => setPatient({ ...patient, gender: e.target.value })}>
                    <option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option>
                  </select>
                </label>
                <label><span className="label">How will you pay?</span>
                  <select className="input" value={patient.payment} onChange={(e) => setPatient({ ...patient, payment: e.target.value })}>
                    <option>Cash / M-Pesa</option><option>SHA</option><option>Private insurance</option><option>Corporate scheme</option>
                  </select>
                </label>
                <fieldset><legend className="label">Have you visited us before?</legend>
                  <div className="flex gap-2">
                    {[{ v: true, l: 'First visit' }, { v: false, l: 'Returning' }].map((o) => (
                      <button key={o.l} type="button" onClick={() => setPatient({ ...patient, new_patient: o.v })} className={`flex-1 rounded-xl border-2 py-2.5 text-sm font-semibold ${patient.new_patient === o.v ? 'border-brand-700 bg-brand-50 text-brand-900' : 'border-slate-200 text-slate-600'}`}>{o.l}</button>
                    ))}
                  </div>
                </fieldset>
                <label className="sm:col-span-2"><span className="label">Reason for visit (optional)</span><textarea className="input min-h-24" maxLength={1000} value={patient.reason} onChange={(e) => setPatient({ ...patient, reason: e.target.value })} placeholder="Briefly describe your symptoms or what you’d like to discuss" /></label>
                <label className="flex items-start gap-3 text-sm text-slate-600 sm:col-span-2">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-brand-700" />
                  <span>I agree that {settings.hospital_name} may store these details to manage my appointment, as described in the <Link to="/privacy" className="font-medium text-brand-700 underline">privacy notice</Link>.</span>
                </label>
              </div>
              {formError && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{formError}</p>}
              <div className="mt-8 flex justify-between">
                <button type="button" onClick={() => setStep(1)} className="btn-ghost"><ArrowLeft className="h-4 w-4" /> Back</button>
                <button type="submit" className="btn-primary">Review booking <ArrowRight className="h-4 w-4" /></button>
              </div>
            </form>
          )}

          {/* ---------- Step 4: confirm ---------- */}
          {step === 3 && date && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-brand-950">Check and confirm</h2>
              <dl className="mt-5 divide-y divide-slate-100 rounded-2xl bg-mist px-5 text-sm">
                {[
                  ['Department', department?.name ?? doctor?.department?.name ?? 'Any'],
                  ['Doctor', doctor?.name ?? 'First available'],
                  ['Date', formatDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })],
                  ['Time', time ? formatTime(time) : 'We’ll call to confirm'],
                  ['Patient', patient.name],
                  ['Phone', patient.phone],
                  ['Payment', patient.payment],
                  ...(doctor?.consultation_fee != null ? [['Consultation fee', formatPrice(doctor.consultation_fee)]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold text-brand-950">{v}</dd></div>
                ))}
              </dl>
              {formError && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{formError}</p>}
              <div className="mt-8 flex justify-between">
                <button type="button" onClick={() => setStep(2)} className="btn-ghost" disabled={busy}><ArrowLeft className="h-4 w-4" /> Back</button>
                <button type="button" onClick={confirm} className="btn-primary" disabled={busy}>{busy ? <Spinner className="h-4 w-4" /> : <Check className="h-4 w-4" />} Confirm booking</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Summary({ doctor, departmentName, onChange }: { doctor: Doctor | null; departmentName?: string; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-mist p-4">
      <div className="flex items-center gap-3">
        {doctor ? <DoctorAvatar name={doctor.name} photo={doctor.photo_path} className="h-12 w-12 text-sm" rounded="rounded-xl" /> : <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-500"><UserRound className="h-5 w-5" /></span>}
        <span><span className="block font-bold text-brand-950">{doctor?.name ?? 'First available doctor'}</span><span className="text-sm text-slate-500">{doctor?.department?.name ?? departmentName}</span></span>
      </div>
      <button type="button" onClick={onChange} className="btn-ghost btn-sm">Change</button>
    </div>
  )
}

function icsFile({ reference, title, date, time, location }: { reference: string; title: string; date: string; time: string | null; location: string | null }) {
  const compact = date.replace(/-/g, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hospital//Booking//EN', 'BEGIN:VEVENT', `UID:${reference}@hospital`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`]
  if (time) {
    const [h, m] = time.split(':').map(Number)
    const end = h! * 60 + m! + 30
    lines.push(`DTSTART:${compact}T${time.replace(':', '').slice(0, 4)}00`, `DTEND:${compact}T${String(Math.floor(end / 60)).padStart(2, '0')}${String(end % 60).padStart(2, '0')}00`)
  } else {
    lines.push(`DTSTART;VALUE=DATE:${compact}`)
  }
  lines.push(`SUMMARY:${title}`, `DESCRIPTION:Booking reference ${reference}`, ...(location ? [`LOCATION:${location.replace(/,/g, '\\,')}`] : []), 'END:VEVENT', 'END:VCALENDAR')
  return URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }))
}

function Success({ reference, doctor, departmentName, date, time, hospital, address }: { reference: string; doctor: Doctor | null; departmentName?: string; date: string; time: string | null; hospital: string; address: string | null }) {
  const ics = useMemo(() => icsFile({ reference, title: `Appointment at ${hospital}${doctor ? ` with ${doctor.name}` : ''}`, date, time, location: address }), [reference, hospital, doctor, date, time, address])
  return (
    <div className="bg-mist">
      <div className="container-page max-w-2xl py-14">
        <div className="card p-8 text-center animate-fade-up sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 className="h-8 w-8" /></div>
          <h1 className="mt-6 text-3xl font-extrabold text-brand-950">Booking received</h1>
          <p className="mt-2 text-slate-600">We’ll call or text you to confirm. Please keep your reference number.</p>
          <p className="mx-auto mt-6 w-fit rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50 px-8 py-4 font-display text-3xl font-extrabold tracking-wider text-brand-800">{reference}</p>
          <dl className="mx-auto mt-8 max-w-sm space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">When</dt><dd className="font-semibold text-brand-950">{formatDate(date, { weekday: 'short', day: 'numeric', month: 'short' })}{time ? `, ${formatTime(time)}` : ''}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">With</dt><dd className="font-semibold text-brand-950">{doctor?.name ?? `First available, ${departmentName ?? ''}`}</dd></div>
          </dl>
          <p className="mt-6 text-xs text-slate-500">Please arrive 15 minutes early with your ID and insurance card.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            <a href={ics} download={`appointment-${reference}.ics`} className="btn-secondary"><CalendarPlus className="h-4 w-4" /> Add to calendar</a>
            <button type="button" onClick={() => window.print()} className="btn-secondary"><Printer className="h-4 w-4" /> Print</button>
            <Link to="/appointment-status" className="btn-primary"><CalendarCheck className="h-4 w-4" /> Manage booking</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
