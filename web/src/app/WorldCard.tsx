import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Kind, WorldMeta } from '../templates/kit'
import { LANG } from './i18n'
import { calm, cx } from './ui'
import { pictures, worldLine, worldName } from './worlds'
export const HI = LANG === 'hi' ? '-hi' : ''
/** The first screen of a world. It starts to move when it is in the middle of a phone, or under a mouse. */
export function Peek({ m, eager, play = true }: { m: WorldMeta; eager?: boolean; play?: boolean }) {
  const ref = useRef<HTMLDivElement>(null),
    vid = useRef<HTMLVideoElement>(null),
    [on, set] = useState(false),
    film = pictures[m.id] === 2 && play
  useEffect(() => {
    const e = ref.current
    if (!e || !film || calm()) return
    if (matchMedia('(hover: hover)').matches) {
      const host = e.closest('a,button') ?? e,
        a = () => set(true),
        b = () => set(false)
      host.addEventListener('pointerenter', a)
      host.addEventListener('pointerleave', b)
      host.addEventListener('focus', a)
      host.addEventListener('blur', b)
      return () => {
        host.removeEventListener('pointerenter', a)
        host.removeEventListener('pointerleave', b)
        host.removeEventListener('focus', a)
        host.removeEventListener('blur', b)
      }
    }
    const o = new IntersectionObserver((x) => set(x[0].isIntersecting), { rootMargin: '-38% -30% -38% -30%' })
    o.observe(e)
    return () => o.disconnect()
  }, [film])
  useEffect(() => {
    const v = vid.current
    if (!v) return
    if (on) v.play().catch(() => {})
    else v.pause()
  }, [on])
  return (
    <div ref={ref} className={cx('peek', on && 'on')} style={{ '--a': m.accent } as React.CSSProperties}>
      {pictures[m.id] ? (
        <img
          src={`/previews/${m.id}-top${HI}.webp`}
          alt=""
          width={720}
          height={1440}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
        />
      ) : (
        <span className="peek-none" aria-hidden="true">
          {worldName(m)}
        </span>
      )}
      {film && on && (
        <video ref={vid} src={`/previews/${m.id}${HI}.webm`} muted loop playsInline autoPlay aria-hidden="true" />
      )}
    </div>
  )
}
export function WorldCard({ m, eager, kind }: { m: WorldMeta; eager?: boolean; kind?: Kind | null }) {
  return (
    <Link to={'/worlds/' + m.id + (kind && kind !== m.kinds[0] ? '?kind=' + kind : '')} className="wcard">
      <Peek m={m} eager={eager} />
      <b>{worldName(m)}</b>
      <span>{worldLine(m)}</span>
    </Link>
  )
}
