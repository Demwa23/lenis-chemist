import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// GitHub Pages serves 404.html for any unknown path (e.g. /repo/products/abc).
// It stores the requested URL and loads the app shell, which restores it.
function githubPagesSpaFallback(base: string): Plugin {
  return {
    name: 'github-pages-spa-fallback',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: `<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>Lenis Chemist</title><script>sessionStorage.setItem('spa-redirect', location.href);location.replace(location.origin + ${JSON.stringify(base)});</script></head><body></body></html>`,
      })
    },
  }
}

// BASE_PATH is set by the GitHub Actions workflow to "/<repository-name>/"
// so that every asset and route works under the real GitHub Pages URL.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const base = env.BASE_PATH || '/'
  return {
    base,
    plugins: [react(), tailwindcss(), githubPagesSpaFallback(base)],
  }
})
