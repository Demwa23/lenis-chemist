import { AlertTriangle, RotateCcw, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'

export function EmptyState({
  title, message, action, icon,
}: { title: string; message: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-stone-300 bg-stone-25 px-6 py-16 text-center animate-fade-in">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-mint-100 text-forest-700">
        {icon ?? <SearchX className="h-6 w-6" />}
      </div>
      <h3 className="text-xl text-forest-900">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-stone-600">{message}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-3xl border border-red-200 bg-red-50/60 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-700">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-xl text-red-900">Something went wrong</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-red-800/80">{message}</p>
      <p className="mt-1 text-xs text-red-800/60">Please check your internet connection and try again.</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-6">
          <RotateCcw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-stone-200/70 bg-white">
      <div className="aspect-[4/5] animate-pulse bg-gradient-to-br from-mint-50 to-stone-100" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-stone-200" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-stone-200" />
        <div className="h-4 w-1/4 animate-pulse rounded bg-stone-200" />
      </div>
    </div>
  )
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  )
}

export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
