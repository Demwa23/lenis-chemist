import { Lock } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { LogoMark } from '../components/Logo'
import { Spinner } from '../components/States'
import { useAuth } from '../hooks/AuthContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { isSupabaseConfigured } from '../lib/supabase'
import { NotConfigured } from './AdminGuard'

export default function AdminLogin() {
  useDocumentTitle('Staff sign in')
  const { signIn, isAdmin, ready } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from || '/admin'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!isSupabaseConfigured) return <NotConfigured />
  if (ready && isAdmin) return <Navigate to={from} replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!email || !password) return setError('Enter your email and password.')
    setBusy(true)
    try {
      await signIn(email.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,var(--color-brand-100),white_60%)] p-5">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark className="h-12 w-12" />
          <h1 className="mt-5 text-3xl font-extrabold text-brand-950">Staff sign in</h1>
          <p className="mt-2 text-sm text-slate-500">Manage appointments and website content</p>
        </div>
        <form onSubmit={submit} className="card space-y-4 p-6" noValidate>
          <label className="block"><span className="label">Email</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" autoComplete="username" required /></label>
          <label className="block"><span className="label">Password</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="current-password" required /></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? <Spinner className="h-4 w-4" /> : <Lock className="h-4 w-4" />} Sign in</button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-500">Forgotten your password? Ask the site owner to reset it in Supabase. <Link to="/" className="mt-2 block font-medium text-brand-700">← Back to website</Link></p>
      </div>
    </div>
  )
}
