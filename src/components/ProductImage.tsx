import { Pill } from 'lucide-react'
import { useState } from 'react'
import { publicImageUrl } from '../lib/supabase'

interface Props {
  path?: string | null
  alt: string
  className?: string
  eager?: boolean
  sizes?: string
}

/** Product photo with graceful fallback when there is no photo or it fails to load. */
export function ProductImage({ path, alt, className = '', eager = false }: Props) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  if (!path || failed) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-mint-100 via-mint-50 to-white ${className}`}
        role="img"
        aria-label={`${alt} – photo coming soon`}
      >
        <div className="absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-forest-100/60" />
        <div className="absolute -top-6 -left-6 h-20 w-20 rounded-full bg-white/80" />
        <Pill className="relative h-10 w-10 text-forest-300" strokeWidth={1.3} />
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden bg-stone-50 ${className}`}>
      {!loaded && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-mint-50 to-stone-100" />}
      <img
        src={publicImageUrl(path)}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-contain transition duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}
