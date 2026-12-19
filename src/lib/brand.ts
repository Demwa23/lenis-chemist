// Build-time brand defaults. Edit brand.config.json at the repository root to
// rebrand a new copy of the site. The name and colour can also be changed later
// in the dashboard (Pharmacy details), which overrides these values at runtime.
import config from '../../brand.config.json'

export interface BrandConfig {
  name: string
  tagline: string
  description: string
  color: string
}

const HEX = /^#[0-9a-f]{6}$/i

export const brand: BrandConfig = {
  name: config.name?.trim() || 'Pharmacy',
  tagline: config.tagline?.trim() || 'Your trusted neighbourhood pharmacy',
  description: config.description?.trim() || '',
  color: HEX.test(config.color) ? config.color : '#14452f',
}

export function isValidBrandColor(value: string | null | undefined): value is string {
  return Boolean(value && HEX.test(value))
}

/** Current display name, kept in sync with the pharmacy details once they load. */
let currentName = brand.name
export const getBrandName = () => currentName

/** Apply the brand colour and name to the page. All greens on the site derive from --brand. */
export function applyBrand(name: string, color: string | null | undefined) {
  currentName = name || brand.name
  const c = isValidBrandColor(color) ? color : brand.color
  document.documentElement.style.setProperty('--brand', c)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c)
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (icon) icon.href = faviconDataUrl(c)
}

export function faviconDataUrl(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${color}"/><path d="M27 14h10v13h13v10H37v13H27V37H14V27h13z" fill="#ffffff" fill-opacity="0.88"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
