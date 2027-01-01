/**
 * The whole site on this computer.
 *   npm start      the built site
 *   npm run dev    the same with Vite in front: a change in web/src shows at once
 * Everything it keeps is in data/: the database, the photos and the secret. See README.md for the settings.
 */
import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { brotliCompressSync, constants } from 'node:zlib'
import { join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.mjs'
import { csp } from './csp.mjs'
import { limiter } from './limit.mjs'
import { chrome, folder, hasChrome, sqlite, worldIds } from './node.mjs'
import { pages } from './page.mjs'

const ROOT = fileURLToPath(new URL('../', import.meta.url)),
  DIST = join(ROOT, 'dist'),
  DAY = 864e5
const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  svg: 'image/svg+xml',
  png: 'image/png',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  woff2: 'font/woff2',
  json: 'application/json',
  webmanifest: 'application/manifest+json',
  txt: 'text/plain; charset=utf-8',
  webm: 'video/webm',
}
const ZIP = /^(html|js|css|svg|json|webmanifest|txt)$/
/** Addresses that belong to the API. Every other one is a file of the site, or the site itself. */
const OURS = /^\/(api|i|p|still)\//

/** Links are signed with this. Lose it and every link stops working; change it and the same happens. */
function secretIn(data) {
  if (process.env.LINK_SECRET) return process.env.LINK_SECRET
  const f = join(data, 'secret')
  if (!existsSync(f)) {
    writeFileSync(f, randomBytes(32).toString('base64url'))
    chmodSync(f, 0o600)
  }
  return readFileSync(f, 'utf8').trim()
}

/** Which built files each world needs, so that a guest's phone fetches them together and not one after the other. */
function partsOf(dist) {
  let m
  try {
    m = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'))
  } catch {
    return {}
  }
  const all = (key, seen = new Set()) => {
    const c = m[key]
    if (!c || seen.has(key)) return seen
    seen.add(key)
    for (const k of c.imports ?? []) all(k, seen)
    return seen
  }
  const files = (keys) => [...new Set([...keys].flatMap((k) => [...(m[k].css ?? []), m[k].file]))]
  const guest = all('src/guest/start.tsx')
  return Object.fromEntries(
    [...worldIds()].map((id) => [
      id,
      files(new Set([...guest, ...all(`src/templates/${id}/index.tsx`)])).filter((f) => /\.(js|css)$/.test(f)),
    ]),
  )
}

/** The built site: a file where there is one, index.html for every page of the app. */
function site(dist) {
  const zipped = new Map()
  const shell = readFileSync(join(dist, 'index.html'), 'utf8'),
    rules = csp(shell),
    framed = csp(shell, "'self'")
  return (req) => {
    const path = decodeURIComponent(new URL(req.url).pathname),
      f = normalize(join(dist, path)),
      real =
        f.startsWith(dist + sep) && !path.startsWith('/.') && /\.\w+$/.test(f) && existsSync(f) && statSync(f).isFile()
    if (!real && /\.\w+$/.test(path)) return new Response('Not found', { status: 404 })
    const file = real ? f : join(dist, 'index.html'),
      ext = file.split('.').pop(),
      frame = path === '/frame'
    const h = new Headers({
      'content-type': TYPES[ext] ?? 'application/octet-stream',
      'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      'content-security-policy': frame ? framed : rules,
      'x-frame-options': frame ? 'SAMEORIGIN' : 'DENY',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
    })
    let b = readFileSync(file)
    if (ZIP.test(ext) && /\bbr\b/.test(req.headers.get('accept-encoding') ?? '')) {
      if (!zipped.has(file))
        zipped.set(file, brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } }))
      b = zipped.get(file)
      h.set('content-encoding', 'br')
      h.set('vary', 'accept-encoding')
    }
    return new Response(b, { headers: h })
  }
}

/** No request may be larger than a photo. */
async function bodyOf(q, most = 400_000) {
  const parts = []
  let n = 0
  for await (const c of q) {
    n += c.length
    if (n > most) throw Object.assign(new Error('big'), { status: 413 })
    parts.push(c)
  }
  return parts.length ? Buffer.concat(parts) : undefined
}

export async function serve({
  port = 4321,
  host = 'localhost',
  data = join(ROOT, 'data'),
  dist = DIST,
  dev = false,
  quiet = false,
  ...more
} = {}) {
  mkdirSync(data, { recursive: true })
  const s = createServer((q, a) => answer(q, a)),
    vite =
      dev &&
      (await (
        await import('vite')
      ).createServer({
        configFile: join(ROOT, 'vite.config.ts'),
        server: { middlewareMode: true, hmr: { server: s } }, // live reload over the same port
      }))
  if (!dev && !existsSync(join(dist, 'index.html'))) throw new Error('There is no built site yet. Run: npm run build')
  const assets = dev ? null : site(dist),
    shell = dev
      ? async () => vite.transformIndexHtml('/', readFileSync(join(ROOT, 'web/index.html'), 'utf8'))
      : async () => readFileSync(join(dist, 'index.html'), 'utf8')
  const sql = sqlite(join(data, 'invitely.db'))
  const app = createApp({
    sql,
    files: folder(join(data, 'files')),
    // while you build, Vite brings its own inline scripts: the strict rules are for the built site
    page: dev ? pages(shell) : pages(shell, csp, partsOf(dist)),
    shots: (await hasChrome()) ? chrome() : null,
    worlds: (id) => worldIds().has(id),
    secret: secretIn(data),
    limit: limiter(),
    log: quiet ? () => {} : (s) => console.log(new Date().toISOString().slice(11, 19), s),
    ...more,
  })
  async function answer(q, a) {
    try {
      const behind = process.env.PUBLIC_URL, // a proxy in front speaks https, and only it knows who is asking
        origin = behind ? new URL(behind).origin : `http://${q.headers.host}`,
        who = (behind && q.headers['x-forwarded-for']?.split(',').pop().trim()) || q.socket.remoteAddress
      if (vite && !OURS.test(q.url)) {
        // a page of the app, or something Vite knows
        if (q.method === 'GET' && !/\.\w+(\?|$)|^\/(@|src\/|node_modules\/)/.test(q.url)) {
          a.writeHead(200, { 'content-type': TYPES.html })
          return a.end(await shell())
        }
        return vite.middlewares(q, a)
      }
      const req = new Request(origin + q.url, { method: q.method, headers: q.headers, body: await bodyOf(q) }),
        r = OURS.test(new URL(req.url).pathname) ? await app.fetch(req, who) : assets(req)
      a.writeHead(r.status, Object.fromEntries(r.headers))
      a.end(q.method === 'HEAD' ? undefined : Buffer.from(await r.arrayBuffer()))
    } catch (e) {
      a.writeHead(e?.status ?? 500)
      a.end()
    }
  }
  // what has run out is deleted at the start and once a day
  const clean = () => app.sweep().catch(() => console.error('The daily clean-up failed. It is tried again tomorrow.'))
  await clean()
  const daily = setInterval(clean, DAY)
  daily.unref()
  await new Promise((ok, no) => s.once('error', no).listen(port, host, ok))
  return {
    app,
    sql,
    url: `http://localhost:${s.address().port}`,
    close: async () => {
      clearInterval(daily)
      await vite?.close?.()
      await new Promise((ok) => s.close(ok))
    },
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // while Chrome is open for a picture, playwright catches these signals and the server would stay
  for (const s of ['SIGINT', 'SIGTERM']) process.once(s, () => process.exit(0))
  const port = +(process.env.PORT || 4321)
  try {
    const { url } = await serve({
      port,
      host: process.env.HOST || 'localhost',
      data: process.env.DATA || join(ROOT, 'data'),
      dev: process.argv.includes('--dev'),
    })
    console.log(`\nInvitely is open at ${url}\n`)
  } catch (e) {
    console.error(e.code === 'EADDRINUSE' ? `Port ${port} is taken. Try: PORT=4322 npm start` : e.message)
    process.exit(1)
  }
}
