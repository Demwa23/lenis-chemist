import { ArrowLeft, ChevronLeft, ChevronRight, FileLock2, Info, MessageSquareText, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AvailabilityBadge, PrescriptionBadge } from '../components/Badges'
import { EnquiryActions } from '../components/EnquiryActions'
import { ProductCard } from '../components/ProductCard'
import { ProductImage } from '../components/ProductImage'
import { EmptyState, ErrorState } from '../components/States'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fetchProductBySlug, fetchPublishedProducts } from '../lib/api'
import { availabilityLabel, prescriptionLabel, publishedPrice, sortImages } from '../lib/format'
import type { PrescriptionClass } from '../lib/types'

const guidance: Record<PrescriptionClass, { icon: typeof Info; title: string; text: string; tone: string }> = {
  otc: {
    icon: ShieldCheck,
    title: 'General sale medicine',
    text: 'Always read the label and use as directed. If symptoms persist or you are unsure, ask our pharmacist for advice.',
    tone: 'bg-mint-50 border-mint-200 text-forest-900',
  },
  pharmacy_only: {
    icon: MessageSquareText,
    title: 'Pharmacist consultation required',
    text: 'This product is supplied only after a short consultation with our pharmacist to make sure it is suitable for you.',
    tone: 'bg-amber-50 border-amber-200 text-amber-950',
  },
  prescription_only: {
    icon: FileLock2,
    title: 'Prescription-only medicine',
    text: 'This medicine can only be dispensed against a valid prescription from a licensed prescriber, after review by our registered pharmacist. It cannot be reserved or supplied through this website. Please bring your original prescription to the pharmacy, and do not send prescriptions or medical details through this site.',
    tone: 'bg-rose-50 border-rose-200 text-rose-950',
  },
}

export default function ProductDetail() {
  const { slug = '' } = useParams()
  const { data: product, error, loading, reload } = useAsync(() => fetchProductBySlug(slug), [slug])
  const all = useAsync(fetchPublishedProducts)
  const [active, setActive] = useState(0)
  useEffect(() => setActive(0), [slug])
  useDocumentTitle(product?.name ?? (loading ? undefined : 'Product not found'), product?.short_description ?? product?.description ?? undefined)

  const images = useMemo(() => sortImages(product?.images), [product])
  const related = useMemo(
    () => (all.data ?? []).filter((p) => p.id !== product?.id && p.category_id && p.category_id === product?.category_id).slice(0, 4),
    [all.data, product],
  )

  if (loading) {
    return (
      <div className="container-page grid gap-10 py-12 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-mint-50" />
        <div className="space-y-4 pt-6">
          <div className="h-4 w-24 animate-pulse rounded bg-stone-200" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-stone-200" />
          <div className="h-5 w-1/3 animate-pulse rounded bg-stone-200" />
          <div className="h-24 w-full animate-pulse rounded bg-stone-100" />
        </div>
      </div>
    )
  }
  if (error) return <div className="container-page py-16"><ErrorState message={error.message} onRetry={reload} /></div>
  if (!product) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Product not found" message="This product may no longer be listed. Browse our catalogue or contact us and we'll help you find an alternative." action={<><Link to="/products" className="btn-primary">Browse products</Link><Link to="/contact" className="btn-secondary">Contact us</Link></>} />
      </div>
    )
  }

  const price = publishedPrice(product)
  const g = guidance[product.prescription]
  const current = images[active]
  const go = (d: number) => setActive((i) => (i + d + images.length) % images.length)

  return (
    <div className="pb-28 lg:pb-0">
      <div className="container-page py-8 md:py-12">
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-stone-500" aria-label="Breadcrumb">
          <Link to="/products" className="flex items-center gap-1 hover:text-forest-700"><ArrowLeft className="h-4 w-4" /> Products</Link>
          {product.category && (<><span>/</span><Link to={`/categories/${product.category.slug}`} className="hover:text-forest-700">{product.category.name}</Link></>)}
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* Gallery */}
          <div className="lg:sticky lg:top-36 lg:self-start">
            <div className="group relative overflow-hidden rounded-[2rem] border border-stone-200/70 bg-gradient-to-br from-white to-mint-50">
              <ProductImage key={current?.id ?? 'none'} path={current?.storage_path} alt={current?.alt_text || product.name} className="aspect-square w-full p-8 sm:p-12 [&_img]:mix-blend-multiply" eager />
              {images.length > 1 && (
                <>
                  <button type="button" onClick={() => go(-1)} className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-card transition hover:bg-white" aria-label="Previous photo"><ChevronLeft className="h-5 w-5" /></button>
                  <button type="button" onClick={() => go(1)} className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-card transition hover:bg-white" aria-label="Next photo"><ChevronRight className="h-5 w-5" /></button>
                  <span className="absolute right-4 bottom-4 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-stone-600">{active + 1} / {images.length}</span>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button key={img.id} type="button" onClick={() => setActive(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === active} className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-white transition ${i === active ? 'border-forest-600' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                    <ProductImage path={img.storage_path} alt="" className="h-full w-full p-1.5" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="animate-fade-up">
            {product.brand && <p className="eyebrow mb-3">{product.brand}</p>}
            <h1 className="text-3xl leading-tight text-forest-950 sm:text-[2.6rem]">{product.name}</h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <AvailabilityBadge value={product.availability} />
              <PrescriptionBadge value={product.prescription} />
            </div>
            {product.short_description && <p className="mt-5 text-lg leading-8 text-stone-600">{product.short_description}</p>}

            <div className="mt-6 rounded-2xl bg-stone-25 p-5">
              {price ? (
                <>
                  <p className="text-3xl font-semibold text-forest-900">{price}</p>
                  <p className="mt-1 text-xs text-stone-500">Indicative shelf price. Please confirm availability and price with us.</p>
                </>
              ) : (
                <p className="text-sm text-stone-600">
                  {product.prescription === 'prescription_only' ? 'Pricing is confirmed by our pharmacist when your prescription is reviewed.' : 'Contact us for the current price and availability.'}
                </p>
              )}
            </div>

            <div className={`mt-6 flex gap-3 rounded-2xl border p-5 ${g.tone}`}>
              <g.icon className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">{g.title}</p>
                <p className="mt-1 text-sm leading-6 opacity-90">{g.text}</p>
              </div>
            </div>

            <div className="mt-6 hidden lg:block"><EnquiryActions product={product} /></div>
            <p className="mt-3 hidden text-xs text-stone-500 lg:block">Enquiries are free and do not commit you to buy. We do not take orders or payments on this website.</p>

            {product.description && (
              <section className="mt-10">
                <h2 className="text-xl text-forest-950">About this product</h2>
                <div className="mt-3 space-y-3 text-[15px] leading-7 whitespace-pre-line text-stone-600">{product.description}</div>
              </section>
            )}

            <section className="mt-10">
              <h2 className="text-xl text-forest-950">Product details</h2>
              <dl className="mt-3 divide-y divide-stone-100 rounded-2xl border border-stone-200/70">
                {[
                  ...(product.brand ? [{ label: 'Brand', value: product.brand }] : []),
                  ...(product.category ? [{ label: 'Category', value: product.category.name }] : []),
                  ...product.specifications,
                  { label: 'Classification', value: prescriptionLabel[product.prescription] },
                  { label: 'Availability', value: availabilityLabel[product.availability] },
                ].map((s, i) => (
                  <div key={`${s.label}-${i}`} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-5 py-3.5 text-sm">
                    <dt className="text-stone-500">{s.label}</dt>
                    <dd className="font-medium text-ink">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <p className="mt-8 flex gap-2 text-xs leading-5 text-stone-500">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              Product information is provided for general reference and may differ from the packaging. It is not a substitute for professional medical advice. Always read the label and consult a pharmacist or doctor.
            </p>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-6 text-2xl text-forest-950 sm:text-3xl">More in {product.category?.name}</h2>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </section>
        )}
      </div>

      {/* Mobile sticky enquiry bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <EnquiryActions product={product} compact />
      </div>
    </div>
  )
}
