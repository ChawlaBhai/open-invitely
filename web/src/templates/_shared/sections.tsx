/** Pieces several worlds use: lines that appear when seen, a canvas that sleeps off screen, the facts of a function. Not a world itself (no meta.ts), so it is never listed. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { calm, breadth, useStill, Was, type FnView, type read } from '../kit'
export type R = ReturnType<typeof read>
/** Length of the longest word in letters as people see them (a Devanagari cluster counts once, and a little more for a vowel sign that stands beside it or a joined letter). Drives the size of names. */
const beside = (w: string) => (w.match(/[ािीोौॉ]/g)?.length ?? 0) * 0.35 + (w.match(/(?<!र)्(?!र)/g)?.length ?? 0) * 0.5
export const letters = (...s: string[]) =>
  Math.max(4, ...s.flatMap((x) => x.split(/\s+/)).map((w) => breadth(w) + beside(w)))
/** Same numbers every time, so a picture and a page agree. */
export const rng =
  (seed = 7) =>
  () =>
    ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
/** Becomes `on` once it is on the screen. `live` lets it go off again when it leaves. */
export function useSeen<T extends HTMLElement = HTMLDivElement>(margin = '0px 0px -18% 0px', live = false) {
  const still = useStill(),
    ref = useRef<T>(null),
    [on, set] = useState(() => still || calm())
  useEffect(() => {
    if (still || calm() || !ref.current) return
    const o = new IntersectionObserver(
      ([e]) => {
        const y = e.isIntersecting || (!live && e.boundingClientRect.top < 0)
        if (y) {
          set(true)
          if (!live) o.disconnect()
        } else if (live) set(false)
      },
      { rootMargin: margin },
    )
    o.observe(ref.current)
    return () => o.disconnect()
  }, [still, margin, live])
  return [ref, on] as const
}
export function Seen({
  children,
  className = '',
  style,
  margin,
  live,
}: {
  children?: ReactNode
  className?: string
  style?: CSSProperties
  margin?: string
  live?: boolean
}) {
  const [ref, on] = useSeen(margin, live)
  return (
    <div ref={ref} className={`${className} ${on ? 'on' : ''}`} style={style}>
      {children}
    </div>
  )
}
/** In a picture (story, PDF) as sharp as the paper, but never a canvas bigger than a phone can hold. */
const sharp = (w: number, h: number) =>
  Math.min(devicePixelRatio || 1, 3, 8000 / Math.max(w, h, 1), Math.sqrt(16e6 / Math.max(1, w * h)))
/** A canvas that only works while it can be seen. In a still page it draws once. `p` is what you set on the returned ref. */
export function Paint({
  draw,
  className,
  style,
  dpr = 1.5,
  fps = 60,
  still: at = 4,
}: {
  draw: (c: CanvasRenderingContext2D, w: number, h: number, t: number) => void
  className?: string
  style?: CSSProperties
  dpr?: number
  fps?: number
  still?: number
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    still = useStill(),
    d = useRef(draw)
  d.current = draw
  useEffect(() => {
    const el = ref.current,
      c = el?.getContext('2d')
    if (!el || !c) return
    const stop = still || calm()
    let k = 1,
      w = 0,
      h = 0,
      f = 0,
      seen = false,
      last = 0
    const one = (t: number) => {
      c.setTransform(k, 0, 0, k, 0, 0)
      c.clearRect(0, 0, w, h)
      d.current(c, w, h, t)
    }
    const size = () => {
      w = el.clientWidth
      h = el.clientHeight
      k = still ? sharp(w, h) : Math.min(devicePixelRatio || 1, dpr)
      el.width = w * k
      el.height = h * k
      if (w && h) one(stop ? at : performance.now() / 1000)
    }
    const loop = (n: number) => {
        f = 0
        if (!seen || document.hidden) return
        if (n - last > 1000 / fps - 3) {
          last = n
          one(n / 1000)
        }
        f = requestAnimationFrame(loop)
      },
      go = () => {
        if (!stop && seen && !f && !document.hidden) f = requestAnimationFrame(loop)
      }
    const o = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting
        go()
      }),
      z = new ResizeObserver(size)
    o.observe(el)
    z.observe(el)
    size()
    document.addEventListener('visibilitychange', go)
    return () => {
      o.disconnect()
      z.disconnect()
      cancelAnimationFrame(f)
      document.removeEventListener('visibilitychange', go)
    }
  }, [still, dpr, fps, at])
  return <canvas ref={ref} className={className} style={style} aria-hidden="true" />
}
/** Day and month that never part. */
export const Day = ({ f, year }: { f: FnView; year?: boolean }) => (
  <span style={{ whiteSpace: 'nowrap' }}>
    {f.when.d} {f.when.month}
    {year ? ` ${f.when.y}` : ''}
  </span>
)
/** Everything a guest needs about one function. A world dresses the class names; `skip` leaves out what it has already drawn. */
export function Facts({ f, r, className = '', skip = '' }: { f: FnView; r: R; className?: string; skip?: string }) {
  const L = r.L,
    has = (k: string) => !skip.includes(k)
  return (
    <div className={`fx ${className} ${f.off ? 'fx-off' : ''}`}>
      {f.off && has('off') && <p className="fx-no">{L.cancelled}</p>}
      {has('day') && (
        <p className="fx-day">
          <b>{f.when.weekday}</b> <Day f={f} />
          <Was f={f} k="date" L={L} />
        </p>
      )}
      {has('at') && f.at && (
        <p className="fx-at">
          {f.at}
          <Was f={f} k="time" L={L} />
        </p>
      )}
      {has('place') && f.place && (
        <p className="fx-place">
          {f.place}
          <Was f={f} k="place" L={L} />
        </p>
      )}
      {has('addr') && f.addr && (
        <p className="fx-addr">
          {f.addr}
          <Was f={f} k="addr" L={L} />
        </p>
      )}
      {has('dress') && f.dress && (
        <p className="fx-dress">
          <span>{L.dress}</span> {f.dress}
        </p>
      )}
      {has('note') && f.note && <p className="fx-note">{f.note}</p>}
      {has('go') && !f.off && (
        <p className="fx-go">
          {f.mapUrl && (
            <a href={f.mapUrl} target="_blank" rel="noreferrer">
              {L.map}
            </a>
          )}
          <a href={f.calUrl} target="_blank" rel="noreferrer">
            {L.cal}
          </a>
        </p>
      )}
    </div>
  )
}
export const FACTS_CSS = `.fx p{margin:0}.fx-day,.fx-at{font-size:20px}.fx-place{font-size:19px;font-weight:700;margin-top:12px!important}.fx-addr,.fx-dress,.fx-note{font-size:16px;line-height:1.45}.fx-dress,.fx-note{margin-top:8px!important}.fx-dress span{opacity:.8;margin-right:4px}.fx-dress span::after{content:':'}.fx-go{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px!important;justify-content:inherit}.fx-go a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 16px;font-size:16px;color:inherit;text-decoration:none;border:1.5px solid currentColor;border-radius:99px}.fx-no{display:inline-block;font-size:18px;font-weight:700;padding:4px 14px;border:2px solid currentColor;transform:rotate(-3deg);margin:6px 0 10px!important}.fx-off .fx-day,.fx-off .fx-at,.fx-off .fx-place,.fx-off .fx-addr{text-decoration:line-through;text-decoration-thickness:1px}`
