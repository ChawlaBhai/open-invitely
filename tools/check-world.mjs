// Looks at a world the way people will: npm run world:check -- my-world [wedding,nikah]
// Takes pictures into work/check/<id>/ and prints what is wrong: sideways scrolling, tiny, cut or invisible text, dead pictures, errors, long empty gaps.
// The second word says which sample people suit it. The names are in web/src/templates/fixtures.ts.
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { ROOT, studio } from './lib.mjs'
const [id, asked] = process.argv.slice(2)
if (!id || id.startsWith('_') || !existsSync(`${ROOT}web/src/templates/${id}/index.tsx`)) {
  console.error('Which world? npm run world:check -- toy-train')
  process.exit(1)
}
const SAMPLE = { engagement: 'engaged', housewarming: 'home', party: 'birthday' },
  first = /kinds:\s*\['(\w+)'/.exec(readFileSync(`${ROOT}web/src/templates/${id}/meta.ts`, 'utf8'))?.[1] ?? 'wedding',
  people = asked ? asked.split(',') : [SAMPLE[first] ?? first],
  dir = `${ROOT}work/check/${id}`
mkdirSync(dir, { recursive: true })

/** Runs in the page. */
const faults = () => {
  const W = innerWidth,
    out = [],
    root = document.getElementById('root'),
    spans = [],
    tiny = new Set(),
    cut = new Set(),
    off = new Set()
  if (document.documentElement.scrollWidth > W + 1)
    out.push(`scrolls sideways: ${document.documentElement.scrollWidth} > ${W}`)
  for (const e of root.querySelectorAll('*')) {
    if (e.closest('[aria-hidden=true]')) continue
    const s = getComputedStyle(e),
      own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()),
      img = e.tagName === 'IMG'
    if (img && (!e.complete || !e.naturalWidth)) out.push('dead picture ' + e.getAttribute('src'))
    if (!own && !img) continue
    const q = e.getBoundingClientRect()
    if (!q.width) continue
    spans.push([q.top + scrollY, q.bottom + scrollY])
    if (img) continue
    const t = e.textContent.trim().slice(0, 30)
    if (parseFloat(s.fontSize) < 12) tiny.add(`${s.fontSize} "${t}"`)
    if (e.scrollWidth > e.clientWidth + 2 && s.overflowX !== 'visible' && s.display !== 'inline') cut.add(`"${t}"`)
    if (q.left < -2 || q.right > W + 2) off.add(`"${t}"`)
    if (+s.opacity < 0.05) out.push(`invisible "${t}"`)
  }
  for (const [what, set] of [
    ['text under 12px', tiny],
    ['cut', cut],
    ['off the screen', off],
  ])
    if (set.size) out.push(`${what}: ${[...set].slice(0, 4).join(', ')}`)
  spans.sort((a, b) => a[0] - b[0])
  let end = 0
  for (const [a, z] of spans) {
    if (a - end > innerHeight * 0.75) out.push(`empty for ${Math.round(a - end)}px at ${Math.round(end)}`)
    end = Math.max(end, z)
  }
  return { out, height: document.documentElement.scrollHeight }
}

const { base, browser, close } = await studio()
let bad = 0
const look = async (view, width, who, still) => {
  const height = 800,
    p = await browser.newPage({ viewport: { width, height } }),
    errors = []
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 160)))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)))
  await p.goto(`${base}/workbench.html?id=${id}&d=${who}&bare${still ? '&still' : ''}`)
  await p.waitForFunction(() => document.getElementById('root').innerText.length > 20, null, { timeout: 30_000 })
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: `${dir}/${view}-${who}-top.png` })
  if (!still) {
    // all the way down and back, so that everything that waits for the eye has been seen
    const H = await p.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < H; y += height * 0.6) {
      await p.mouse.wheel(0, height * 0.6)
      await p.waitForTimeout(110)
    }
    await p.waitForTimeout(800)
    await p.evaluate(() => scrollTo(0, 0))
    await p.waitForTimeout(250)
  }
  // pictures far down wait to be reached; in a picture nobody scrolls
  await p.evaluate(() =>
    Promise.all(
      [...document.images].map((i) => {
        i.loading = 'eager'
        return i.decode().catch(() => {})
      }),
    ),
  )
  await p.screenshot({ path: `${dir}/${view}-${who}.png`, fullPage: true })
  const r = await p.evaluate(faults),
    all = [...r.out, ...errors]
  bad += all.length
  console.log(`${view} ${who}, ${r.height}px:`, all.length ? '\n   ' + all.join('\n   ') : 'ok')
  await p.close()
}
try {
  for (const who of [...people, 'hi', 'long', 'min']) await look('phone', 390, who)
  await look('desk', 1280, people[0])
  await look('still', 1280, people[0], true)
} finally {
  await close()
}
console.log(bad ? `${bad} to look at.` : 'Nothing wrong found. Now look at the pictures yourself.', `\n${dir}`)
process.exitCode = bad ? 1 : 0
