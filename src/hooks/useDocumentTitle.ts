import { useEffect } from 'react'
import { useSettings } from './SettingsContext'

export function useDocumentTitle(title: string | undefined, description?: string) {
  const { settings } = useSettings()
  const name = settings.hospital_name
  useEffect(() => {
    if (!title) return
    document.title = title === name ? `${name} · ${settings.tagline ?? 'Hospital'}` : `${title} · ${name}`
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description.slice(0, 160))
  }, [title, description, name, settings.tagline])
}
