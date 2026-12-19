import { useEffect } from 'react'
import { getBrandName } from '../lib/brand'

export function useDocumentTitle(title: string | undefined, description?: string) {
  useEffect(() => {
    if (!title) return
    const name = getBrandName()
    document.title = title.includes(name) ? title : `${title} · ${name}`
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', description.slice(0, 160))
    }
  }, [title, description])
}
