const kes = new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 })

export function formatPrice(value: number | null | undefined): string {
  if (value == null) return ''
  if (value === 0) return 'Free'
  return kes.format(value).replace(/KES|Ksh/, 'KSh')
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

export function initials(name: string): string {
  return name
    .replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}

/** "2026-12-21" → Date at local midnight (avoids UTC shifting the day). */
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y!, (m ?? 1) - 1, d ?? 1)
}

export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function formatDate(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }): string {
  if (!iso) return ''
  const d = iso.length <= 10 ? parseDate(iso) : new Date(iso)
  return d.toLocaleDateString('en-KE', opts)
}

/** "14:30" or "14:30:00" → "2:30 pm" */
export function formatTime(t: string | null | undefined): string {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  const suffix = h! >= 12 ? 'pm' : 'am'
  const hour = ((h! + 11) % 12) + 1
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`
}

export const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const dayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
