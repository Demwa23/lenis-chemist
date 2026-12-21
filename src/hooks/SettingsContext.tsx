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
  const settings = data ?? demoSettings
  return <SettingsContext.Provider value={{ settings, loading, reload }}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)
