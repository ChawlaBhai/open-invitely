/**
 * Films a page one frame at a time. The clock and every animation stand still between two frames, so nothing stutters, however slow the computer is.
 * Needs Chrome, and img2webp from libwebp (brew install webp, apt install webp).
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

/** Runs in each frame of the page: moves CSS animations and transitions on by dt, as the page clock does with everything else. */
const animate = (dt) => {
  const known = (window.__known ??= new WeakMap())
  for (const a of document.getAnimations()) {
    if (a.timeline !== document.timeline) continue
    if (!known.has(a)) {
      if (a.playState === 'paused') continue
      a.pause()
      known.set(a, +(a.currentTime ?? 0))
      continue
    }
    const t = known.get(a) + dt
    known.set(a, t)
    if (t >= a.effect.getComputedTiming().endTime) a.finish()
    else a.currentTime = t
  }
}
/** A curve through [time, value] points that never overshoots. */
export const curve = (points) => (t) => {
  let i = points.findIndex(([x]) => x > t)
  if (i < 0) return points.at(-1)[1]
  if (!i) return points[0][1]
  const slope = (j) => (points[j + 1][1] - points[j][1]) / (points[j + 1][0] - points[j][0]),
    bend = (j) => {
      if (!j || j === points.length - 1) return 0
      const a = slope(j - 1),
        b = slope(j)
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
    }
  i--
  const [x0, y0] = points[i],
    [x1, y1] = points[i + 1],
    h = x1 - x0,
    s = (t - x0) / h
  return (
    (2 * s ** 3 - 3 * s ** 2 + 1) * y0 +
    (s ** 3 - 2 * s ** 2 + s) * h * bend(i) +
    (3 * s ** 2 - 2 * s ** 3) * y1 +
    (s ** 3 - s ** 2) * h * bend(i + 1)
  )
}

export async function filmer(base, work) {
  const browser = await chromium.launch({
    channel: 'chrome',
    // the stage comes from this script, so Chrome takes it for a page from elsewhere and would block Vite's live reload
    args: ['--disable-features=LocalNetworkAccessChecks'],
  })
  async function open(html, width, height, scale = 1) {
    const c = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, locale: 'en-IN' })
    await c.clock.install()
    // the pages refuse to be framed by others. Here the frame is our own
    await c.route(
      (u) => u.origin === base,
      async (r) => {
        if (new URL(r.request().url()).pathname === '/stage')
          return r.fulfill({ contentType: 'text/html; charset=utf-8', body: html })
        if (r.request().resourceType() !== 'document') return r.continue()
        const a = await r.fetch(),
          headers = a.headers()
        delete headers['x-frame-options']
        delete headers['content-security-policy']
        return r.fulfill({ response: a, headers })
      },
    )
    const p = await c.newPage()
    p.on('pageerror', (e) => console.log('   page error:', e.message.slice(0, 200)))
    await p.goto(base + '/stage')
    await ready(p)
    return p
  }
  /** Waits until every world is drawn and every font and picture is there. */
  async function ready(p) {
    await p.waitForTimeout(900)
    for (const f of p.frames()) {
      await f.waitForFunction(
        () =>
          !document.querySelector('.g-wait') &&
          (!document.getElementById('root') || document.getElementById('root').innerText.length > 20),
        null,
        { timeout: 60_000 },
      )
      await f.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(
          [...document.images].map((i) => {
            i.loading = 'eager'
            return i.decode().catch(() => {})
          }),
        )
        const s = document.createElement('style')
        s.textContent = '::-webkit-scrollbar{display:none}*{caret-color:transparent!important}'
        document.head.append(s)
      })
    }
  }
  const scroll = (f, y) =>
    f.evaluate((y) => {
      scrollTo({ top: y, behavior: 'instant' })
      dispatchEvent(new Event('scroll'))
    }, y)
  async function tick(p, ms) {
    await p.clock.runFor(ms)
    await Promise.all(p.frames().map((f) => f.evaluate(animate, ms).catch(() => {})))
  }
  return {
    browser,
    open,
    ready,
    scroll,
    tick,
    /** draw(t, page) is called before each frame, t in seconds. The end fades into the first frame, so the film has no seam. */
    async film(
      file,
      {
        html,
        width,
        height,
        fps = 20,
        seconds,
        quality = 60,
        fade = 0.5,
        before,
        draw,
        clear,
        lead = 0,
        scale = 1,
        only = false,
      },
    ) {
      const p = await open(html, width, height, scale),
        dir = `${work}/${file.split('/').at(-1)}`,
        ms = Math.round(1000 / fps),
        n = Math.round(seconds * fps),
        list = []
      rmSync(dir, { recursive: true, force: true })
      mkdirSync(dir, { recursive: true })
      await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 500))
      const scene = (await before?.(p)) ?? {}
      for (let i = 0; i < lead * fps; i++) await tick(p, ms)
      for (let i = 0; i < n; i++) {
        await draw?.(i / fps, p, scene)
        await tick(p, ms)
        const left = n - i,
          k = fade && left <= fade * fps ? 1 - left / (fade * fps + 1) : 0
        if (k) await p.evaluate((k) => (document.getElementById('veil').style.opacity = k), k)
        const shot = await p.screenshot({ omitBackground: !!clear }),
          name = `${dir}/${String(i).padStart(4, '0')}.png`
        writeFileSync(name, shot)
        list.push(name)
        if (!i && fade)
          await p.evaluate(async (s) => {
            const v = new Image()
            v.id = 'veil'
            v.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:9999;opacity:0;pointer-events:none'
            v.src = 'data:image/png;base64,' + s
            await v.decode()
            document.body.append(v)
          }, shot.toString('base64'))
      }
      await p.context().close()
      if (only) return dir // the frames, for a longer film
      execFileSync(
        'img2webp',
        ['-loop', '0', '-lossy', '-q', String(quality), '-m', '4', '-d', String(ms), ...list, '-o', file],
        {
          stdio: 'ignore',
          maxBuffer: 1e8,
        },
      )
      console.log(file.split('/').slice(-2).join('/'), `${n} frames`, Math.round(statSync(file).size / 1024), 'KB')
    },
    close: () => browser.close(),
  }
}
