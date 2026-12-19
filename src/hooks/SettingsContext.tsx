import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { applyBrand } from '../lib/brand'
import { fetchSettings } from '../lib/api'
import { demoSettings } from '../lib/demoData'
import type { SiteSettings } from '../lib/types'
import { useAsync } from './useAsync'

interface Ctx {
  settings: SiteSettings
  loading: boolean
  reload: () => void
}

const SettingsContext = createContext<Ctx>({ settings: demoSettings, loading: true, reload: () => {} })

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { data, loading, reload } = useAsync(fetchSettings)
  const settings = data ?? demoSettings
  // Brand colour and name from the dashboard override the build-time defaults.
  useEffect(() => {
    applyBrand(settings.pharmacy_name, settings.brand_color)
  }, [settings.pharmacy_name, settings.brand_color])
  // If settings fail to load we fall back to sensible defaults so contact links still render.
  return (
    <SettingsContext.Provider value={{ settings, loading, reload }}>
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => useContext(SettingsContext)
