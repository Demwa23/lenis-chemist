import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { primaryImage, publishedPrice } from '../lib/format'
import type { Product } from '../lib/types'
import { AvailabilityBadge, PrescriptionBadge } from './Badges'
import { ProductImage } from './ProductImage'

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const img = primaryImage(product)
  const price = publishedPrice(product)
  return (
    <Link
      to={`/products/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-forest-200 hover:shadow-lift animate-fade-up"
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="relative">
        <ProductImage
          path={img?.storage_path}
          alt={img?.alt_text || product.name}
          className="aspect-[4/5] w-full p-6 transition duration-500 group-hover:scale-[1.03] [&_img]:mix-blend-multiply"
        />
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          <PrescriptionBadge value={product.prescription} compact />
          <span className="ml-auto flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-white/90 text-forest-800 opacity-0 shadow-sm backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 border-t border-stone-100 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-wide text-stone-500 uppercase">
          <span className="truncate">{product.brand || product.category?.name || 'Pharmacy'}</span>
        </div>
        <h3 className="line-clamp-2 font-sans text-[15px] leading-snug font-semibold text-ink sm:text-base">{product.name}</h3>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className={price ? 'text-base font-semibold text-forest-800' : 'text-xs font-medium text-stone-500'}>
            {price ?? (product.prescription === 'prescription_only' ? 'Ask our pharmacist' : 'Price on enquiry')}
          </span>
          <AvailabilityBadge value={product.availability} />
        </div>
      </div>
    </Link>
  )
}
