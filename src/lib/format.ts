import type { Availability, PrescriptionClass, Product, ProductImage } from './types'

const kes = new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 })

export function formatPrice(value: number | null | undefined): string {
  if (value == null) return ''
  return kes.format(value).replace(/KES|Ksh/, 'KSh')
}

export function publishedPrice(p: Pick<Product, 'price' | 'show_price'>): string | null {
  return p.show_price && p.price != null ? formatPrice(p.price) : null
}

export const availabilityLabel: Record<Availability, string> = {
  in_stock: 'In stock',
  low_stock: 'Limited stock',
  out_of_stock: 'Out of stock',
  on_request: 'Available on request',
}

export const prescriptionLabel: Record<PrescriptionClass, string> = {
  otc: 'Over the counter',
  pharmacy_only: 'Pharmacist advice required',
  prescription_only: 'Prescription only',
}

export const prescriptionShort: Record<PrescriptionClass, string> = {
  otc: 'OTC',
  pharmacy_only: 'Pharmacy medicine',
  prescription_only: 'Prescription only',
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function sortImages(images: ProductImage[] = []): ProductImage[] {
  return [...images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
}

export function primaryImage(p: Pick<Product, 'images'>): ProductImage | undefined {
  return sortImages(p.images)[0]
}

/** Normalises a Kenyan phone number to the international digits WhatsApp expects. */
export function toWhatsAppNumber(raw: string | null | undefined): string | null {
  if (!raw) return null
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = '254' + digits.slice(1)
  if (digits.length === 9 && /^[17]/.test(digits)) digits = '254' + digits
  return digits.length >= 10 && digits.length <= 15 ? digits : null
}

export function whatsappLink(number: string | null | undefined, message: string): string | null {
  const n = toWhatsAppNumber(number)
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(message)}` : null
}

export function telLink(phone: string | null | undefined): string | null {
  if (!phone) return null
  const cleaned = phone.replace(/[^\d+]/g, '')
  return cleaned ? `tel:${cleaned}` : null
}
