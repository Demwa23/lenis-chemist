import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { fetchSettings } from '../lib/api'
import { demoSettings } from '../lib/demoData'
import { publicImageUrl } from '../lib/supabase'
import type { SiteSettings } from '../lib/types'
import { useAsync } from './useAsync'

interface Ctx {
  settings: SiteSettings
  loading: boolean
  reload: () => void
}

const SettingsContext = createContext<Ctx>({ settings: demoSettings, loading: true, reload: () => {} })

// index.html reads this key before the app loads, so the right tab icon shows straight away.
const FAVICON_KEY = 'hospital-favicon'

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { data, loading, reload } = useAsync(fetchSettings)
  const settings = data ?? demoSettings

  // Use the uploaded logo as the browser tab icon.
  useEffect(() => {
    if (!data) return
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!icon) return
    const url = publicImageUrl(data.logo_path)
    if (url) {
      icon.removeAttribute('type')
      icon.href = url
      localStorage.setItem(FAVICON_KEY, url)
    } else {
      icon.type = 'image/svg+xml'
      icon.href = `${import.meta.env.BASE_URL}favicon.svg`
      localStorage.removeItem(FAVICON_KEY)
    }
  }, [data])

  return <SettingsContext.Provider value={{ settings, loading, reload }}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)
