/** The invitation as it stands, in a phone. What is not typed yet is filled in for the eye only. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { toInvite, type EventFn } from '../shared/fields.mjs'
import { SETS } from '../shared/names.mjs'
import { DAY, today } from '../shared/when.mjs'
import type { Invite } from '../templates/kit'
import { LANG, t } from './i18n'
import { blobs, type Draft } from './store'
import { cx } from './ui'
export function preview(d: Draft, photos: string[]): Invite {
  const day = today(Date.now() + 60 * DAY),
    hi = d.lang === 'hi',
    set = Object.values(SETS[d.kind])[0],
    fns: Partial<EventFn>[] = d.fns.length
      ? d.fns.map((f) => ({ ...f, date: f.date || day }))
      : set.map(([kind, n], i) => ({ id: 'fake0' + i, kind, name: '', date: today(Date.now() + (60 + n) * DAY) }))
  return {
    ...toInvite(
      {
        ...d,
        a: d.a.trim() || (hi ? 'आपका नाम' : 'Your name'),
        b: d.b.trim() || (d.kind === 'wedding' || d.kind === 'engagement' ? (hi ? 'उनका नाम' : 'Their name') : ''),
        age: +(d.age ?? 0) || undefined,
        story: d.story.filter((s) => s.text.trim()),
      } as never,
      [...fns].sort((x, y) => (x.date! + (x.time || '99')).localeCompare(y.date! + (y.time || '99'))),
      { photos },
    ),
    guest: { name: hi ? 'शर्मा जी' : 'Sharma ji', whole: true, seats: 4 },
  }
}
/** Photos of a draft live in the phone's own store; this turns them into addresses the page can show. */
export function useLocalPhotos(ids: string[] = []) {
  const [urls, set] = useState<Record<string, string>>({}),
    key = ids.join()
  useEffect(() => {
    let on = true
    ;(async () => {
      const out: Record<string, string> = {}
      for (const id of ids) {
        if (urls[id]) {
          out[id] = urls[id]
          continue
        }
        const b = await blobs.get(id)
        if (b) out[id] = URL.createObjectURL(b)
      }
      if (on) set(out)
    })()
    return () => {
      on = false
    }
  }, [key])
  return ids.map((id) => urls[id]).filter(Boolean)
}
export function Live({
  design,
  invite,
  meat,
  className,
  title,
}: {
  design: string
  invite: Invite
  meat?: boolean
  className?: string
  title?: string
}) {
  const ref = useRef<HTMLIFrameElement>(null),
    ready = useRef(false),
    box = useRef<HTMLDivElement>(null),
    [k, setK] = useState(0.8),
    msg = useMemo(() => ({ design, invite, meat }), [design, JSON.stringify(invite), meat]),
    last = useRef(msg)
  last.current = msg
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source === ref.current?.contentWindow && e.origin === location.origin && e.data?.frame === 'ready') {
        ready.current = true
        ref.current!.contentWindow!.postMessage(last.current, location.origin)
      }
    }
    addEventListener('message', on)
    return () => removeEventListener('message', on)
  }, [])
  useEffect(() => {
    if (!ready.current) return
    const i = setTimeout(() => ref.current?.contentWindow?.postMessage(msg, location.origin), 260)
    return () => clearTimeout(i)
  }, [msg])
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setK(e.contentRect.width / 390))
    o.observe(box.current!)
    return () => o.disconnect()
  }, [])
  return (
    <div className={cx('live', className)} ref={box}>
      <iframe
        ref={ref}
        src={`/frame?l=${LANG}`}
        title={title ?? t('Your invitation, live', 'आपका न्योता, अभी जैसा है')}
        style={{ transform: `scale(${k})`, height: `${100 / k}%` }}
      />
    </div>
  )
}
/** A world with made-up people. `wide` shows it as a desk would. */
export function Sample({ id, kind, className }: { id: string; kind?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null),
    [k, setK] = useState(1)
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setK(e.contentRect.width / 390))
    o.observe(box.current!)
    return () => o.disconnect()
  }, [])
  return (
    <div className={cx('live', className)} ref={box}>
      <iframe
        src={`/frame?w=${id}&l=${LANG}${kind ? '&k=' + kind : ''}`}
        title={t('Sample invitation with made-up people', 'नमूना न्योता, लोग काल्पनिक हैं')}
        style={{ transform: `scale(${k})`, height: `${100 / k}%` }}
      />
    </div>
  )
}
