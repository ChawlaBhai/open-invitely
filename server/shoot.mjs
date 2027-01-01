/** Makes the story image and the PDF from the invitation itself, in a real browser. `p` is a page of that browser: goto, evaluate, screenshot. */
export const VIEW = {
  story: { width: 360, height: 640, deviceScaleFactor: 3 },
  pdf: { width: 480, height: 900, deviceScaleFactor: 2 },
}
/** The page sets window.stillReady once fonts, pictures and the world are in place. */
export async function shoot(p, { url, as }) {
  const r = await p.goto(url, { waitUntil: 'load', timeout: 25_000 })
  if (!r || r.status() !== 200) throw new Error('page')
  // asked again and again from outside: waitForFunction would need eval, which the page's own rules forbid
  for (const t0 = Date.now(); (await p.evaluate('window.stillReady')) !== true;) {
    if (Date.now() - t0 > 25_000) throw new Error('not ready')
    await new Promise((ok) => setTimeout(ok, 150))
  }
  if (as === 'story') return new Uint8Array(await p.screenshot({ type: 'jpeg', quality: 88 }))
  // One page, as long as the invitation is. It is made of pictures, because gold letters and glows printed as shapes turn into blocks in some viewers (Apple's among them).
  const W = VIEW.pdf.width,
    { h, links } = JSON.parse(
      await p.evaluate(
        `JSON.stringify({ h: Math.ceil(document.documentElement.scrollHeight), links: [...document.querySelectorAll('a[href^="https://"]')].map((a) => { const r = a.getBoundingClientRect(); return { u: a.href, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } }).filter((l) => l.w && l.h) })`,
      ),
    ),
    H = Math.min(14_000, h),
    parts = []
  for (let y = 0; y < H; y += 3000) {
    const n = Math.min(3000, H - y)
    parts.push({
      y,
      h: n,
      b: new Uint8Array(
        await p.screenshot({
          type: 'jpeg',
          quality: 80,
          clip: { x: 0, y, width: W, height: n },
          captureBeyondViewport: true,
        }),
      ),
    })
  }
  return pdf(W, H, parts, links.filter((l) => l.y < H).slice(0, 40))
}
/** The smallest PDF that does it: JPEGs one under the other, and the map links where they are on the page. */
export function pdf(w, h, parts, links) {
  const enc = new TextEncoder(),
    out = [],
    at = []
  let len = 0
  const put = (x) => {
      const b = typeof x === 'string' ? enc.encode(x) : x
      out.push(b)
      len += b.length
    },
    obj = (s, body) => {
      at.push(len)
      put(`${at.length} 0 obj\n${s}`)
      if (body) {
        put('\nstream\n')
        put(body)
        put('\nendstream')
      }
      put('\nendobj\n')
    }
  const k = 0.75,
    n = parts.length,
    f = (x) => +(x * k).toFixed(2),
    page = enc.encode(parts.map((p, i) => `q ${f(w)} 0 0 ${f(p.h)} 0 ${f(h - p.y - p.h)} cm /I${i} Do Q`).join('\n')),
    safe = (u) => u.replace(/[^\x21-\x7e]/g, encodeURIComponent).replace(/[\\()]/g, (c) => '\\' + c)
  put('%PDF-1.4\n')
  obj('<< /Type /Catalog /Pages 2 0 R >>')
  obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  obj(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(w)} ${f(h)}] /Contents 4 0 R /Resources << /XObject << ${parts.map((_, i) => `/I${i} ${5 + i} 0 R`).join(' ')} >> >> /Annots [${links.map((_, i) => `${5 + n + i} 0 R`).join(' ')}] >>`,
  )
  obj(`<< /Length ${page.length} >>`, page)
  for (const p of parts)
    obj(
      `<< /Type /XObject /Subtype /Image /Width ${w * VIEW.pdf.deviceScaleFactor} /Height ${p.h * VIEW.pdf.deviceScaleFactor} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.b.length} >>`,
      p.b,
    )
  for (const l of links)
    obj(
      `<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${f(l.x)} ${f(h - l.y - l.h)} ${f(l.x + l.w)} ${f(h - l.y)}] /A << /S /URI /URI (${safe(l.u)}) >> >>`,
    )
  const x = len
  put(
    `xref\n0 ${at.length + 1}\n0000000000 65535 f \n${at.map((a) => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${at.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`,
  )
  const all = new Uint8Array(len)
  let i = 0
  for (const b of out) {
    all.set(b, i)
    i += b.length
  }
  return all
}
