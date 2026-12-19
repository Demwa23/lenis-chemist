import { useEffect } from 'react'

export function useDocumentTitle(title: string | undefined, description?: string) {
  useEffect(() => {
    if (!title) return
    document.title = title.includes('Lenis') ? title : `${title} · Lenis Chemist`
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', description.slice(0, 160))
    }
  }, [title, description])
}
