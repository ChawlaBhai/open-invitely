import { FACE } from '../shared/config.mjs'
import type { EventData } from '../shared/fields.mjs'
import { world } from './worlds'
/** The picture WhatsApp shows with a link: the world, with these people's names on it. Drawn on the host's phone. No date in it, because not everybody is invited to every day. */
export async function face(d: EventData): Promise<Blob> {
  const m = world(d.design),
    c = document.createElement('canvas'),
    W = (c.width = FACE.w),
    H = (c.height = FACE.h),
    x = c.getContext('2d')!,
    hi = d.lang === 'hi' || /[\u0900-\u097f]/.test(d.a + d.b),
    font = `'Anek Latin','Anek Devanagari',sans-serif`
  await Promise.all([
    document.fonts.load(`800 120px 'Anek Latin'`, 'A'),
    hi ? document.fonts.load(`800 120px 'Anek Devanagari'`, 'क') : null,
  ])
  x.fillStyle = '#0b0910'
  x.fillRect(0, 0, W, H)
  const g = x.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, m?.accent ?? '#ff5c7a')
  g.addColorStop(1, '#0b0910')
  x.globalAlpha = 0.55
  x.fillStyle = g
  x.fillRect(0, 0, W, H)
  x.globalAlpha = 1
  // the sample picture holds other people's names, so only a soft, large piece of it is used as light and colour, and a sharp strip without words at its edge
  try {
    const i = new Image()
    i.src = `/previews/${d.design}-hero.webp`
    await i.decode()
    x.filter = 'blur(38px) saturate(1.25)'
    x.drawImage(i, -80, -80, W + 160, H + 160)
    x.filter = 'none'
  } catch {
    /* no picture of this world yet */
  }
  const s = x.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 700)
  s.addColorStop(0, '#0b0910d9')
  s.addColorStop(0.75, '#0b0910a0')
  s.addColorStop(1, '#0b091030')
  x.fillStyle = s
  x.fillRect(0, 0, W, H)
  // the doorway
  x.save()
  x.strokeStyle = m?.accent ?? '#ffd93d'
  x.lineWidth = 5
  x.beginPath()
  const l = 90,
    r = W - 90,
    t = 46,
    b = H + 20
  x.moveTo(l, b)
  x.lineTo(l, 300)
  x.bezierCurveTo(l, 130, 330, 130, W / 2, t)
  x.bezierCurveTo(W - 330, 130, r, 130, r, 300)
  x.lineTo(r, b)
  x.stroke()
  x.restore()
  x.textAlign = 'center'
  x.fillStyle = '#fff'
  const names = d.b ? [d.a, d.b] : [d.a]
  let size = 148
  const wide = () => {
    x.font = `800 ${size}px ${font}`
    return Math.max(...names.map((n) => x.measureText(n).width))
  }
  while (size > 40 && wide() > 860) size -= 4
  const and = d.lang === 'hi' ? 'और' : '&',
    gap = size * (hi ? 1.22 : 1.02),
    y0 = names.length > 1 ? 330 - gap * 0.28 : 390
  names.forEach((n, i) => x.fillText(n, W / 2, y0 + i * (gap + size * 0.36)))
  if (names.length > 1) {
    x.font = `600 ${Math.round(size * 0.4)}px ${font}`
    x.fillStyle = m?.accent ?? '#ffd93d'
    x.fillText(and, W / 2, y0 + gap * 0.56)
  }
  x.font = `600 38px ${font}`
  x.fillStyle = '#fff'
  x.fillText(d.lang === 'hi' ? 'आपको न्योता है' : 'You are invited', W / 2, H - 34)
  for (const q of [0.86, 0.74, 0.6, 0.45]) {
    const o = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', q))
    if (o && o.size < FACE.server) return o
  }
  throw new Error('picture')
}
