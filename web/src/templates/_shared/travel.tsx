/** Plumbing for worlds you travel through. Nothing here has a look of its own. No meta.ts, so it is never listed as a world. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { calm, breadth, useStill, Was, type FnView, type read } from '../kit'

export type R = ReturnType<typeof read>
/** true when nothing may move or be pinned */
export const useFlat = () => {
  const s = useStill()
  return s || calm()
}
export const rng = (s: number) => () => {
  s = (s + 0x6d2b79f5) | 0
  let t = Math.imul(s ^ (s >>> 15), 1 | s)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const mix = (a: number, b: number, p: number) => a + (b - a) * p
export const span = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)))
export const ease = (p: number) => p * p * (3 - 2 * p)
export const n1 = (x: number) => +x.toFixed(1)
export const graphemes = (w: string) => {
  try {
    return [...new Intl.Segmenter('hi').segment(w)].map((s) => s.segment)
  } catch {
    return [...w]
  }
}
/** A size at which the longest word is `vw` wide on the screen, never over `max` px. k = mean letter width in em. */
export const fit = (words: string[], k: number, vw: number, max: number) => {
  const n = Math.max(3, ...words.flatMap((w) => w.split(/\s+/)).map(breadth))
  return `min(${max}px, ${(vw / (n * k)).toFixed(2)}vw)`
}

/** An invisible ruler as long as its parent. Tells how far the screen has gone through it: 0 when the tops meet, 1 when the ends meet, and the pixels. Only this empty element is measured, so nothing is restyled by it. */
export function Travel({ on, at = 0 }: { on: (p: number, px: number, h: number) => void; at?: number }) {
  const ref = useRef<HTMLElement>(null),
    flat = useFlat(),
    cb = useRef(on)
  cb.current = on
  useEffect(() => {
    const el = ref.current!
    if (flat) {
      cb.current(at, 0, el.offsetHeight)
      return
    }
    let f = 0,
      was = false
    const go = () => {
      f = 0
      const r = el.getBoundingClientRect(),
        far = r.bottom < -400 || r.top > innerHeight + 400
      if (far && was) return
      was = far
      cb.current(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))), -r.top, r.height)
    }
    const ask = () => {
      f ||= requestAnimationFrame(go)
    }
    go()
    const o = new ResizeObserver(ask)
    o.observe(el)
    addEventListener('scroll', ask, { passive: true, capture: true })
    return () => {
      removeEventListener('scroll', ask, { capture: true })
      o.disconnect()
      cancelAnimationFrame(f)
    }
  }, [flat, at])
  return (
    <i ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', visibility: 'hidden' }} />
  )
}
/** A backdrop that stays on the screen while its parent (position: relative) scrolls over it. In a still picture it is only the first `flatH` px. */
export function Stage({
  children,
  z = 0,
  flatH = 800,
  style,
}: {
  children: ReactNode
  z?: number
  flatH?: number
  style?: CSSProperties
}) {
  const flat = useFlat()
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, zIndex: z, pointerEvents: 'none' }}>
      <div
        className="c-stage"
        style={{
          position: flat ? 'absolute' : 'sticky',
          top: 0,
          left: 0,
          width: '100%',
          height: flat ? flatH : undefined,
          overflow: 'hidden',
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  )
}
/** In a picture (story, PDF) as sharp as the paper, but never a canvas bigger than a phone can hold. */
const sharp = (w: number, h: number) =>
  Math.min(devicePixelRatio || 1, 3, 8000 / Math.max(w, h, 1), Math.sqrt(16e6 / Math.max(1, w * h)))
/** A canvas that sleeps when nobody sees it, and is one still drawing when nothing may move. */
export function Paint({
  draw,
  className,
  style,
  dpr = 1.5,
  at = 6,
}: {
  draw: (c: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => void
  className?: string
  style?: CSSProperties
  dpr?: number
  at?: number
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    flat = useFlat(),
    d = useRef(draw)
  d.current = draw
  useEffect(() => {
    const el = ref.current!,
      c = el.getContext('2d')!
    let w = 0,
      h = 0,
      f = 0,
      on = false,
      last = 0,
      t = at
    const size = () => {
      w = el.clientWidth
      h = el.clientHeight
      const k = flat ? sharp(w, h) : Math.min(devicePixelRatio || 1, dpr)
      el.width = Math.max(1, w * k)
      el.height = Math.max(1, h * k)
      c.setTransform(k, 0, 0, k, 0, 0)
      if (w && h) d.current(c, w, h, t, 0)
    }
    const go = (n: number) => {
      f = requestAnimationFrame(go)
      const dt = Math.min(0.05, (n - last) / 1000 || 0)
      last = n
      t += dt
      if (w && h) d.current(c, w, h, t, dt)
    }
    const wake = () => {
      const run = on && !document.hidden && !flat
      if (run && !f) {
        last = performance.now()
        f = requestAnimationFrame(go)
      } else if (!run && f) {
        cancelAnimationFrame(f)
        f = 0
      }
    }
    const ro = new ResizeObserver(size)
    ro.observe(el)
    const io = new IntersectionObserver((e) => {
      on = e[e.length - 1].isIntersecting
      wake()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', wake)
    return () => {
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', wake)
      cancelAnimationFrame(f)
    }
  }, [flat, dpr, at])
  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', ...style }}
    />
  )
}
/** true once the element has come well into the screen (always true when nothing may move) */
export function useLit<T extends HTMLElement>(margin = '0px 0px -28% 0px') {
  const flat = useFlat(),
    ref = useRef<T>(null),
    [on, set] = useState(flat)
  useEffect(() => {
    if (on || !ref.current) return
    const o = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting || x.boundingClientRect.top < 0)) {
          set(true)
          o.disconnect()
        }
      },
      { rootMargin: margin },
    )
    o.observe(ref.current)
    return () => o.disconnect()
  }, [on, margin])
  return [ref, on] as const
}
/** The day, never split. */
export const Day = ({ f, r, year }: { f: FnView; r: R; year?: boolean }) => (
  <div className="f-day">
    <span className="f-wd">{f.when.weekday}</span>{' '}
    <span className="f-dm">
      {f.when.d} {f.when.month}
      {year ? ` ${f.when.y}` : ''}
    </span>
    <Was f={f} k="date" L={r.L} />
  </div>
)
export const Hour = ({ f, r }: { f: FnView; r: R }) =>
  f.at || f.was?.time ? (
    <div className="f-at">
      {f.at}
      <Was f={f} k="time" L={r.L} />
    </div>
  ) : null
export const Spot = ({ f, r }: { f: FnView; r: R }) =>
  f.place || f.addr ? (
    <div className="f-spot">
      {f.place && <span className="f-pl">{f.place}</span>}
      <Was f={f} k="place" L={r.L} />
      {f.addr && <span className="f-ad">{f.addr}</span>}
      <Was f={f} k="addr" L={r.L} />
    </div>
  ) : null
export const Wear = ({ f, r }: { f: FnView; r: R }) =>
  f.dress || f.note ? (
    <div className="f-more">
      {f.dress && (
        <p className="f-dr">
          <b>{r.L.dress}</b> {f.dress}
        </p>
      )}
      {f.note && <p className="f-no">{f.note}</p>}
    </div>
  ) : null
export const Links = ({ f, r }: { f: FnView; r: R }) =>
  f.off ? null : (
    <div className="f-go">
      {f.mapUrl && (
        <a href={f.mapUrl} target="_blank" rel="noreferrer">
          {r.L.map}
        </a>
      )}
      <a href={f.calUrl} target="_blank" rel="noreferrer">
        {r.L.cal}
      </a>
    </div>
  )
export const Off = ({ f, r }: { f: FnView; r: R }) => (f.off ? <span className="f-off">{r.L.cancelled}</span> : null)
/** Everything a guest needs about one function, after its title. Each world lays out and colours the f- classes itself. */
export const Facts = ({ f, r }: { f: FnView; r: R }) => (
  <>
    <Day f={f} r={r} />
    <Hour f={f} r={r} />
    <Spot f={f} r={r} />
    <Wear f={f} r={r} />
    <Links f={f} r={r} />
  </>
)
/** Layout every world needs; colours and faces come from the world. Put it first in the world's <style>. */
export const base = (
  w: string,
) => `.${w}{position:relative;overflow:clip;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}.${w} *{box-sizing:border-box}.${w} p,.${w} h1,.${w} h2,.${w} h3,.${w} figure{margin:0}.${w} a{color:inherit}
.${w} .c-stage{height:100vh;height:100lvh}.${w} .full{min-height:100vh;min-height:100svh}.${w}.flat .full{min-height:800px}
.${w} .f-wd,.${w} .f-pl,.${w} .f-ad{display:block}.${w} .f-dm,.${w} .f-at{white-space:nowrap}.${w} .f-at small,.${w} .f-day small{white-space:normal}.${w} .f-go{display:flex;flex-wrap:wrap;gap:10px}.${w} .f-go a{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 18px;text-decoration:none;font-size:16px;white-space:nowrap}
.${w} [data-off] .f-dm,.${w} [data-off] .f-at,.${w} [data-off] .f-pl{text-decoration:line-through;text-decoration-thickness:2px}
.${w}.hi,.${w}.hi *{letter-spacing:0!important;text-transform:none!important}.${w}.hi{line-height:1.5}`
