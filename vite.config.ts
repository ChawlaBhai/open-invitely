import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))
/** Which worlds have pictures: web/public/previews/index.json, written by tools/previews.mjs. */
const pictures = () => {
  try {
    return JSON.parse(readFileSync(here('./web/public/previews/index.json'), 'utf8'))
  } catch {
    return {}
  }
}
export default defineConfig({
  root: here('./web'),
  define: { __PICTURES__: JSON.stringify(pictures()) },
  // three.js is one large file, loaded late and by one world only
  build: { outDir: here('./dist'), emptyOutDir: true, manifest: true, chunkSizeWarningLimit: 600 },
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': here('./web/src') } },
})
