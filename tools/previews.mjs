/**
 * The pictures of the worlds in the gallery: npm run world:pictures [-- my-world other-world]
 *   <id>-top.webp    the first screen on a phone, 720x1440      <id>-hero.webp   the first screen on a desk, 1440x900
 *   <id>-og.jpg      what a chat app shows with a link, 1200x630
 *   <id>.webm        four seconds of it alive, 360x720 (only if ffmpeg is installed)
 * The first and the last also in Hindi, with -hi. index.json says what there is; the site reads it when it is built.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { ROOT, studio } from './lib.mjs'
const asked = process.argv.slice(2),
  worlds = ROOT + 'web/src/templates',
  dir = ROOT + 'web/public/previews',
  tmp = ROOT + 'work/previews',
  ids = readdirSync(worlds)
    .filter((id) => !id.startsWith('_') && existsSync(`${worlds}/${id}/meta.ts`))
    .filter((id) => !asked.length || asked.includes(id))
for (const d of [dir, tmp]) mkdirSync(d, { recursive: true })
let ffmpeg = true
try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' })
} catch {
  ffmpeg = false
  console.log('ffmpeg is not installed: pictures only, no films')
}
const { base, browser, close } = await studio(),
  desk = await browser.newPage()

/** Chrome itself turns the PNG into WebP or JPEG: no other tool needed. */
const as = async (png, type, quality, width) =>
  Buffer.from(
    await desk.evaluate(
      async ([s, type, quality, width]) => {
        const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()),
          c = new OffscreenCanvas(width, Math.round((i.height * width) / i.width)),
          x = c.getContext('2d')
        x.imageSmoothingQuality = 'high'
        x.drawImage(i, 0, 0, c.width, c.height)
        const o = new Uint8Array(await (await c.convertToBlob({ type, quality })).arrayBuffer())
        let t = ''
        for (let n = 0; n < o.length; n += 32768) t += String.fromCharCode(...o.subarray(n, n + 32768))
        return btoa(t)
      },
      [png.toString('base64'), type, quality, width],
    ),
    'base64',
  )
async function open(id, lang, options) {
  const c = await browser.newContext(options),
    p = await c.newPage()
  await p.goto(`${base}/frame?w=${id}&bare&l=${lang}`)
  await p.waitForFunction(
    () => !document.querySelector('.g-wait') && document.getElementById('root').innerText.length > 20,
    null,
    { timeout: 40_000 },
  )
  await p.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((i) => {
        i.loading = 'eager'
        return i.decode().catch(() => {})
      }),
    )
  })
  return [c, p]
}
const PHONE = { viewport: { width: 390, height: 780 }, deviceScaleFactor: 1.8462, isMobile: true, hasTouch: true },
  OPENED = 3600 // ms: whatever opens, falls or lights up at the start has done so by then

async function pictures(id) {
  for (const [lang, x] of [
    ['en', ''],
    ['hi', '-hi'],
  ]) {
    const [c, p] = await open(id, lang, PHONE)
    await p.waitForTimeout(OPENED)
    writeFileSync(`${dir}/${id}-top${x}.webp`, await as(await p.screenshot(), 'image/webp', 0.76, 720))
    await c.close()
  }
  const [c, p] = await open(id, 'en', { viewport: { width: 1440, height: 900 } })
  await p.waitForTimeout(OPENED)
  writeFileSync(`${dir}/${id}-hero.webp`, await as(await p.screenshot(), 'image/webp', 0.76, 1440))
  await p.setViewportSize({ width: 1200, height: 630 })
  await p.waitForTimeout(900)
  const shot = await p.screenshot()
  let jpeg,
    q = 0.82
  do {
    jpeg = await as(shot, 'image/jpeg', q, 1200)
    q -= 0.1
  } while (jpeg.length > 240_000 && q > 0.3) // chat apps skip a picture that is too heavy
  writeFileSync(`${dir}/${id}-og.jpg`, jpeg)
  await c.close()
}
async function film(id, lang) {
  const file = `${dir}/${id}${lang === 'hi' ? '-hi' : ''}.webm`,
    work = `${tmp}/${id}-${lang}`,
    [c, p] = await open(id, lang, { viewport: { width: 360, height: 720 }, isMobile: true, hasTouch: true }),
    s = await c.newCDPSession(p),
    frames = []
  s.on('Page.screencastFrame', (f) => {
    frames.push([f.metadata.timestamp, f.data])
    s.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {})
  })
  await p.waitForTimeout(900)
  await s.send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 2 })
  await p.waitForTimeout(1300)
  await p.evaluate(
    () =>
      new Promise((ok) => {
        const t0 = performance.now(),
          far = Math.min(1500, document.documentElement.scrollHeight - innerHeight),
          go = (t) => {
            const k = Math.min(1, (t - t0) / 2600)
            scrollTo(0, far * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2))
            if (k < 1) requestAnimationFrame(go)
            else ok()
          }
        requestAnimationFrame(go)
      }),
  )
  await p.waitForTimeout(150)
  await s.send('Page.stopScreencast')
  await c.close()
  if (frames.length <= 12) return console.log(id, 'moved too little for a film')
  mkdirSync(work, { recursive: true })
  let list = ''
  frames.forEach(([t, d], i) => {
    writeFileSync(`${work}/${i}.jpg`, Buffer.from(d, 'base64'))
    list += `file '${i}.jpg'\nduration ${Math.max(0.01, (frames[i + 1]?.[0] ?? t + 0.04) - t).toFixed(4)}\n`
  })
  writeFileSync(`${work}/list.txt`, list)
  for (const rate of ['560k', '380k', '240k']) {
    const how = `-y -loglevel error -f concat -safe 0 -i ${'@'} -an -vf fps=24,scale=360:720 -t 4 -c:v libvpx-vp9 -b:v ${rate} -deadline good -cpu-used 4 -row-mt 1`
    execFileSync('ffmpeg', [...how.split(' ').map((a) => (a === '@' ? `${work}/list.txt` : a)), file])
    if (statSync(file).size < 350_000) break
  }
  rmSync(work, { recursive: true, force: true })
}
for (const id of ids)
  try {
    await pictures(id)
    if (ffmpeg) for (const lang of ['en', 'hi']) await film(id, lang)
    const all = readdirSync(dir).filter((f) => f.startsWith(id))
    console.log(id, Math.round(all.reduce((n, f) => n + statSync(`${dir}/${f}`).size, 0) / 1024), 'KB')
  } catch (e) {
    console.log('FAILED', id, e.message.split('\n')[0])
    process.exitCode = 1
  }
await close()
/** 1: pictures. 2: a film too. */
const have = {}
for (const f of readdirSync(dir)) {
  const id = /^(.+)-top\.webp$/.exec(f)?.[1]
  if (id) have[id] = existsSync(`${dir}/${id}.webm`) ? 2 : 1
}
writeFileSync(`${dir}/index.json`, JSON.stringify(have, null, 2) + '\n')
console.log(Object.keys(have).length, 'worlds have pictures')
