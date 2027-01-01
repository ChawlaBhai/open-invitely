/** What the two picture tools share: the site served by Vite on a free port, and the installed Chrome. */
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
export const ROOT = fileURLToPath(new URL('../', import.meta.url))
export async function studio() {
  const vite = await createServer({
    configFile: ROOT + 'vite.config.ts',
    logLevel: 'error',
    server: { port: 4390, hmr: false },
  })
  await vite.listen()
  const browser = await chromium.launch({ channel: 'chrome' })
  return {
    base: `http://localhost:${vite.httpServer.address().port}`,
    browser,
    close: async () => {
      await browser.close()
      await vite.close()
    },
  }
}
