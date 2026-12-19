import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv, type Plugin } from 'vite'

interface Brand { name: string; tagline: string; description: string; color: string }

function readBrand(): Brand {
  const raw = JSON.parse(readFileSync(new URL('./brand.config.json', import.meta.url), 'utf8')) as Partial<Brand>
  return {
    name: raw.name?.trim() || 'Pharmacy',
    tagline: raw.tagline?.trim() || 'Your trusted neighbourhood pharmacy',
    description: raw.description?.trim() || 'Browse our pharmacy range and enquire with our pharmacists by phone or WhatsApp.',
    color: /^#[0-9a-f]{6}$/i.test(raw.color ?? '') ? raw.color! : '#14452f',
  }
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function favicon(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${color}"/><path d="M27 14h10v13h13v10H37v13H27V37H14V27h13z" fill="#ffffff" fill-opacity="0.88"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/** Fills the %BRAND_*% placeholders in index.html from brand.config.json. */
function brandHtml(brand: Brand): Plugin {
  return {
    name: 'brand-html',
    transformIndexHtml(html) {
      return html
        .replaceAll('%BRAND_NAME%', escapeHtml(brand.name))
        .replaceAll('%BRAND_DESCRIPTION%', escapeHtml(brand.description))
        .replaceAll('%BRAND_TAGLINE%', escapeHtml(brand.tagline))
        .replaceAll('%BRAND_COLOR%', brand.color)
        .replaceAll('%BRAND_FAVICON%', favicon(brand.color))
    },
  }
}

// GitHub Pages serves 404.html for any unknown path (e.g. /repo/products/abc).
// It stores the requested URL and loads the app shell, which restores it.
function githubPagesSpaFallback(base: string, brand: Brand): Plugin {
  return {
    name: 'github-pages-spa-fallback',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: `<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>${escapeHtml(brand.name)}</title><script>sessionStorage.setItem('spa-redirect', location.href);location.replace(location.origin + ${JSON.stringify(base)});</script></head><body></body></html>`,
      })
    },
  }
}

// BASE_PATH is set by the GitHub Actions workflow to "/<repository-name>/"
// so that every asset and route works under the real GitHub Pages URL.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const base = env.BASE_PATH || '/'
  const brand = readBrand()
  return {
    base,
    plugins: [react(), tailwindcss(), brandHtml(brand), githubPagesSpaFallback(base, brand)],
  }
})
