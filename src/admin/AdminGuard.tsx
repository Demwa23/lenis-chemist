import { Database } from 'lucide-react'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Spinner } from '../components/States'
import { useAuth } from '../hooks/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'

export function NotConfigured() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist p-6">
      <div className="card max-w-lg p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800"><Database className="h-6 w-6" /></div>
        <h1 className="mt-5 text-2xl font-bold text-brand-950">Connect the database first</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The dashboard needs a Supabase project. Add the <code className="rounded bg-slate-100 px-1">VITE_SUPABASE_URL</code> and <code className="rounded bg-slate-100 px-1">VITE_SUPABASE_ANON_KEY</code> values as GitHub repository secrets (or in <code className="rounded bg-slate-100 px-1">.env.local</code> locally), then redeploy. The README has step-by-step instructions.
        </p>
      </div>
    </div>
  )
}

export function AdminGuard({ children }: { children: ReactNode }) {
  const { ready, isAdmin } = useAuth()
  const location = useLocation()
  if (!isSupabaseConfigured) return <NotConfigured />
  if (!ready) {
    return <div className="flex min-h-screen items-center justify-center text-brand-700"><Spinner className="h-8 w-8" /></div>
  }
  if (!isAdmin) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return <>{children}</>
}
