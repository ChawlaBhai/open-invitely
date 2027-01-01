/** Star patterns made the old way: polygons in contact, a pair of rays from the middle of every edge.
 *  Turning the angle of the rays folds one pattern into the next, so scrolling makes the stars open. */
import { useEffect, useRef } from 'react'
import { useScrub, useStill } from '../kit'
type Pt = [number, number]
type Poly = Pt[]
const ngon = (n: number, x: number, y: number, edge: number, turn: number): Poly => {
  const R = edge / 2 / Math.sin(Math.PI / n)
  return Array.from({ length: n }, (_, i) => {
    const a = turn + (i / n) * Math.PI * 2
    return [x + R * Math.cos(a), y + R * Math.sin(a)] as Pt
  })
}
const PI = Math.PI
export type Net = 'eight' | 'twelve' | 'six'
/** tiles covering w by h, centred on the middle */
export function net(kind: Net, w: number, h: number, e: number): Poly[] {
  const out: Poly[] = [],
    cx = w / 2,
    cy = h / 2
  if (kind === 'eight') {
    const d = e * (1 + Math.SQRT2),
      nx = Math.ceil(w / d / 2) + 1,
      ny = Math.ceil(h / d / 2) + 1
    for (let i = -nx; i <= nx; i++)
      for (let j = -ny; j <= ny; j++) {
        out.push(ngon(8, cx + i * d, cy + j * d, e, PI / 8))
        out.push(ngon(4, cx + (i + 0.5) * d, cy + (j + 0.5) * d, e, 0))
      }
  }
  if (kind === 'six') {
    const a = e * Math.sqrt(3),
      b = e * 1.5,
      nx = Math.ceil(w / a / 2) + 1,
      ny = Math.ceil(h / b / 2) + 1
    for (let j = -ny; j <= ny; j++)
      for (let i = -nx; i <= nx; i++) out.push(ngon(6, cx + (i + (j & 1 ? 0.5 : 0)) * a, cy + j * b, e, PI / 6))
  }
  if (kind === 'twelve') {
    const d = e * (3 + Math.sqrt(3)),
      b = (d * Math.sqrt(3)) / 2,
      nx = Math.ceil(w / d / 2) + 1,
      ny = Math.ceil(h / b / 2) + 1,
      r = d / Math.sqrt(3)
    for (let j = -ny; j <= ny; j++)
      for (let i = -nx; i <= nx; i++) {
        const x = cx + (i + (j & 1 ? 0.5 : 0)) * d,
          y = cy + j * b
        out.push(ngon(12, x, y, e, PI / 12))
        for (const a of [PI / 6, PI / 2]) out.push(ngon(6, x + r * Math.cos(a), y + r * Math.sin(a), e, 0))
        for (const a of [0, PI / 3, -PI / 3]) {
          const q = ngon(4, x + (d / 2) * Math.cos(a), y + (d / 2) * Math.sin(a), e, a + PI / 4)
          out.push(q)
        }
      }
  }
  return out
}
/** the star inside one polygon for a ray angle t */
export function star(p: Poly, t: number): Pt[] {
  const n = p.length,
    out: Pt[] = []
  let ax = 0,
    ay = 0
  for (const [x, y] of p) {
    ax += x / n
    ay += y / n
  }
  for (let i = 0; i < n; i++) {
    const a = p[i],
      b = p[(i + 1) % n],
      c = p[(i + 2) % n],
      m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      k: Pt = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]
    out.push(m)
    /* the two rays meet on the line from the centre to the corner they share */
    const half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2,
      cor = Math.hypot(b[0] - ax, b[1] - ay),
      apo = Math.hypot(m[0] - ax, m[1] - ay),
      be = Math.atan2(half, apo),
      al = Math.PI / 2 - t,
      x = (apo * Math.sin(al)) / Math.sin(PI - be - al),
      s = Math.min(x, cor)
    out.push([ax + ((b[0] - ax) / cor) * s, ay + ((b[1] - ay) / cor) * s])
    void k
  }
  return out
}
export function Girih({
  kind,
  size = 46,
  line = '#f3ead2',
  fill = ['#0f6a55', '#0b4a3e', '#14806a'],
  className,
  from = 0.2,
  to = 1.18,
}: {
  kind: Net
  size?: number
  line?: string
  fill?: string[]
  className?: string
  from?: number
  to?: number
}) {
  const cv = useRef<HTMLCanvasElement>(null),
    last = useRef(0.5),
    still = useStill(),
    tiles = useRef<Poly[]>([])
  const paint = (p: number) => {
    last.current = p
    const el = cv.current,
      c = el?.getContext('2d')
    if (!el || !c || !el.clientWidth) return
    const k = Math.min(devicePixelRatio || 1, 1.5),
      t = still ? 1.02 : from + (to - from) * Math.min(1, Math.max(0, (p - 0.06) / 0.62))
    c.setTransform(k, 0, 0, k, 0, 0)
    c.clearRect(0, 0, el.clientWidth, el.clientHeight)
    c.lineJoin = 'round'
    for (const big of [false, true]) {
      c.beginPath()
      for (const q of tiles.current) {
        if (q.length > 4 !== big) continue
        star(q, t).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
        c.closePath()
      }
      c.fillStyle = big ? fill[0] : fill[2]
      c.fill()
      c.lineWidth = 5
      c.strokeStyle = fill[1]
      c.stroke()
      c.lineWidth = 1.7
      c.strokeStyle = line
      c.stroke()
    }
  }
  const ref = useScrub<HTMLDivElement>('pass', (p) => {
    if (Math.abs(p - last.current) > 0.0015 && p > 0 && p < 1) paint(p)
  })
  useEffect(() => {
    const el = cv.current
    if (!el) return
    const k = Math.min(devicePixelRatio || 1, 1.5),
      o = new ResizeObserver(() => {
        el.width = el.clientWidth * k
        el.height = el.clientHeight * k
        tiles.current = net(kind, el.clientWidth, el.clientHeight, size)
        paint(last.current)
      })
    o.observe(el)
    return () => o.disconnect()
  })
  return (
    <div ref={ref} className={className} aria-hidden="true">
      <canvas ref={cv} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  )
}
