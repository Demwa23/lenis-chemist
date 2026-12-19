import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** True when the site has been connected to a Supabase project. */
export const isSupabaseConfigured = Boolean(url && anonKey)

// Only the public "anon" key is ever shipped to the browser. All access control
// is enforced in the database with Row Level Security (see supabase/schema.sql).
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'lenis-admin-auth' },
    })
  : null

export const IMAGE_BUCKET = 'product-images'

export function publicImageUrl(path: string): string {
  if (/^(https?:|data:|blob:)/.test(path)) return path
  if (!supabase) return path
  return supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl
}

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'The website is not connected to its database yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see README).',
    )
  }
  return supabase
}
