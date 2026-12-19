import { FileLock2, MessageSquareText, ShieldCheck } from 'lucide-react'
import { availabilityLabel, prescriptionShort } from '../lib/format'
import type { Availability, PrescriptionClass } from '../lib/types'

const availabilityStyle: Record<Availability, string> = {
  in_stock: 'bg-forest-50 text-forest-700 ring-forest-600/15',
  low_stock: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  out_of_stock: 'bg-stone-100 text-stone-600 ring-stone-500/15',
  on_request: 'bg-sky-50 text-sky-800 ring-sky-600/15',
}

const dot: Record<Availability, string> = {
  in_stock: 'bg-forest-500',
  low_stock: 'bg-amber-500',
  out_of_stock: 'bg-stone-400',
  on_request: 'bg-sky-500',
}

export function AvailabilityBadge({ value }: { value: Availability }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${availabilityStyle[value]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot[value]}`} />
      {availabilityLabel[value]}
    </span>
  )
}

export function PrescriptionBadge({ value, compact = false }: { value: PrescriptionClass; compact?: boolean }) {
  if (value === 'otc' && compact) return null
  const styles: Record<PrescriptionClass, string> = {
    otc: 'bg-white text-forest-800 ring-forest-700/15',
    pharmacy_only: 'bg-amber-50 text-amber-900 ring-amber-600/25',
    prescription_only: 'bg-rose-50 text-rose-800 ring-rose-600/20',
  }
  const Icon = value === 'prescription_only' ? FileLock2 : value === 'pharmacy_only' ? MessageSquareText : ShieldCheck
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${styles[value]}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {value === 'prescription_only' ? 'Rx · Prescription only' : prescriptionShort[value]}
    </span>
  )
}
