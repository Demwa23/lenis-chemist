import type { Session } from '@supabase/supabase-js'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'

interface AuthCtx {
  session: Session | null
  isAdmin: boolean
  ready: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthCtx | null>(null)

async function checkAdmin(session: Session | null): Promise<boolean> {
  if (!supabase || !session) return false
  const { data, error } = await supabase.rpc('is_admin')
  return !error && data === true
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [ready, setReady] = useState(!supabase)

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(async ({ data }) => {
      const admin = await checkAdmin(data.session)
      if (!active) return
      setSession(data.session)
      setIsAdmin(admin)
      setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      // Defer the RPC so it does not run inside the auth callback lock.
      setTimeout(() => checkAdmin(s).then((a) => active && setIsAdmin(a)), 0)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  async function signIn(email: string, password: string) {
    if (!supabase) throw new Error('The database is not connected yet.')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      throw new Error(error.message === 'Invalid login credentials' ? 'Incorrect email or password.' : error.message)
    }
    const admin = await checkAdmin(data.session)
    if (!admin) {
      await supabase.auth.signOut()
      throw new Error('This account does not have administrator access.')
    }
    setSession(data.session)
    setIsAdmin(true)
  }

  async function signOut() {
    await supabase?.auth.signOut()
    setSession(null)
    setIsAdmin(false)
  }

  return <AuthContext.Provider value={{ session, isAdmin, ready, signIn, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
