import { MessageCircle, Phone } from 'lucide-react'
import { useSettings } from '../hooks/SettingsContext'
import { telLink, whatsappLink } from '../lib/format'
import type { Product } from '../lib/types'

export function productEnquiryMessage(product: Product, pharmacyName: string, pageUrl: string): string {
  if (product.prescription === 'prescription_only') {
    return `Hello ${pharmacyName}, I would like to ask a pharmacist about "${product.name}". I understand it is a prescription-only medicine. (${pageUrl})`
  }
  return `Hello ${pharmacyName}, I would like to enquire about "${product.name}"${product.brand ? ` (${product.brand})` : ''}. Is it available? (${pageUrl})`
}

export function EnquiryActions({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { settings } = useSettings()
  const message = productEnquiryMessage(product, settings.pharmacy_name, window.location.href)
  const wa = whatsappLink(settings.whatsapp, message)
  const tel = telLink(settings.phone)
  const rx = product.prescription === 'prescription_only'

  if (!wa && !tel) {
    return (
      <p className="rounded-2xl bg-stone-50 p-4 text-sm text-stone-600">
        Contact details are being updated. Please visit us in store to ask about this product.
      </p>
    )
  }

  return (
    <div className={`flex gap-3 ${compact ? 'flex-row' : 'flex-col sm:flex-row'}`}>
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1 py-3.5">
          <MessageCircle className="h-4 w-4" />
          {compact ? (rx ? 'Ask pharmacist' : 'WhatsApp') : rx ? 'Ask a pharmacist on WhatsApp' : 'Enquire on WhatsApp'}
        </a>
      )}
      {tel && (
        <a href={tel} className="btn-secondary flex-1 py-3.5">
          <Phone className="h-4 w-4" />
          {compact ? 'Call' : `Call ${settings.phone}`}
        </a>
      )}
    </div>
  )
}
