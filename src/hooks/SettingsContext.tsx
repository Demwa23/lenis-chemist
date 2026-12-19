import { createContext, useContext, type ReactNode } from 'react'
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
  // If settings fail to load we fall back to sensible defaults so contact links still render.
  return (
    <SettingsContext.Provider value={{ settings: data ?? demoSettings, loading, reload }}>
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => useContext(SettingsContext)
