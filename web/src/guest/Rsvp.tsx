/** The reply. It stands inside a world and wears its colours. One question per function, big buttons, nothing to learn. */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { NOT_SAID, SPARE, type Reply, type Seen } from '../shared/fields.mjs'
import { fnName } from '../shared/names.mjs'
import { day, shortDay, time } from '../shared/when.mjs'
import type { RsvpLook } from '../templates/kit'
import { W } from './words'
import './rsvp.css'
/** After sending, the form (tall) becomes the thanks (short), far above where the guest stood: bring it to the middle of the screen. */
export const showReply = (e: Element | null | undefined) => {
  if (!e) return
  const r = e.getBoundingClientRect()
  if (r.top >= 8 && r.bottom <= innerHeight - 8) return
  e.scrollIntoView({
    block: r.height > innerHeight - 40 ? 'start' : 'center',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
}
export type Answer = { n: Record<string, number>; jain: number; meat: number; note: string; name?: string }
export function RsvpForm({
  look: k,
  seen,
  send,
  cal,
  onLook,
}: {
  look: RsvpLook
  seen: Seen
  send: (a: Answer) => Promise<Reply>
  cal?: (id: string) => string
  onLook?: (k: RsvpLook) => void
}) {
  const { invite: v } = seen,
    w = W[v.lang],
    live = v.fns.filter((f) => !f.off && !seen.over.includes(f.id)),
    seats = v.guest?.seats ?? 0
  const [r, setR] = useState(seen.reply),
    [n, setN] = useState<Record<string, number | undefined>>(() => seen.reply?.n ?? {}),
    [jain, setJain] = useState(seen.reply?.jain ?? 0),
    [meat, setMeat] = useState(seen.reply?.meat ?? 0),
    [note, setNote] = useState(seen.reply?.note ?? ''),
    [name, setName] = useState(''),
    [edit, setEdit] = useState(!seen.reply),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState(''),
    box = useRef<HTMLDivElement>(null),
    sent = useRef(false)
  useEffect(() => {
    if (seen.reply) {
      setR(seen.reply)
      setN(seen.reply.n)
      setJain(seen.reply.jain)
      setMeat(seen.reply.meat)
      setNote(seen.reply.note)
      setEdit(false)
    }
  }, [seen.reply])
  useEffect(() => onLook?.(k), [k.accent, k.onAccent])
  useEffect(() => {
    if (sent.current && r && !edit) {
      sent.current = false
      showReply(box.current)
    }
  }, [r, edit])
  const top = seats ? seats + (r?.no ? 0 : SPARE) : NOT_SAID,
    most = Math.max(0, ...live.map((f) => n[f.id] ?? 0)),
    first = () => Object.values(n).filter(Boolean).at(-1) || seats || 2,
    over = seats ? most - seats : 0,
    J = Math.min(jain, most),
    M = Math.min(meat, most - J)
  const put = (id: string, x: number) => {
    setErr('')
    try {
      navigator.vibrate?.(6)
    } catch {
      /* no motor */
    }
    setN((o) => ({ ...o, [id]: x }))
  }
  const style = {
    '--ra': k.accent,
    '--ro': k.onAccent,
    '--ri': k.ink,
    '--rp': k.paper,
    '--rl': k.line,
    '--rr': k.radius ?? '18px',
    fontFamily: k.font,
  } as CSSProperties
  const go = async () => {
    if (seen.anyone && !r && !name.trim()) return setErr(w.noName)
    if (live.some((f) => n[f.id] === undefined)) return setErr(w.miss)
    setBusy(true)
    setErr('')
    try {
      const a = await send({
        n: Object.fromEntries(live.map((f) => [f.id, n[f.id]!])),
        jain: J,
        meat: seen.meat ? M : 0,
        note,
        ...(seen.anyone && !r ? { name } : {}),
      })
      sent.current = true
      setR(a)
      setN(a.n)
      setEdit(false)
      try {
        navigator.vibrate?.([12, 60, 18])
      } catch {
        /* no motor */
      }
    } catch (e) {
      setErr(w.err[(e as Error).message] ?? w.err.again)
    }
    setBusy(false)
  }
  if (!live.length)
    return (
      <div className="rv" style={style}>
        <p className="rv-t">{w.closed}</p>
      </div>
    )
  if (r && !edit) {
    const come = live.filter((f) => r.n[f.id])
    return (
      <div className="rv" style={style} ref={box} role="status">
        <p className="rv-t rv-pop">{come.length ? w.thanks : w.sorry}</p>
        <ul className="rv-sum">
          {live.map((f) => (
            <li key={f.id}>
              <span>{fnName(f, v.lang)}</span>
              <b>{r.n[f.id] ? w.people(Math.min(r.n[f.id], r.asks && seats ? seats : 99)) : w.no}</b>
            </li>
          ))}
        </ul>
        {r.asks > 0 && !r.no && <p className="rv-s">{w.asks(r.asks)}</p>}
        {r.no && <p className="rv-s">{w.noRoom}</p>}
        <p className="rv-s">{w.saved}</p>
        {cal && come.length > 0 && (
          <div className="rv-cals">
            {come.map((f) => (
              <a key={f.id} href={cal(f.id)}>
                {come.length > 1 ? `${fnName(f, v.lang)}: ` : ''}
                {w.cal}
              </a>
            ))}
          </div>
        )}
        <button type="button" className="rv-line" onClick={() => setEdit(true)}>
          {w.change}
        </button>
      </div>
    )
  }
  const count = (label: string, x: number, set: (x: number) => void, lo: number, hi: number) => (
    <div className="rv-step" role="group" aria-label={label}>
      <button type="button" aria-label={w.less} disabled={x <= lo} onClick={() => set(x - 1)}>
        −
      </button>
      <output aria-live="polite">{x}</output>
      <button type="button" aria-label={w.more} disabled={x >= hi} onClick={() => set(x + 1)}>
        +
      </button>
    </div>
  )
  return (
    <div className="rv" style={style} ref={box}>
      {seen.anyone && !r && (
        <label className="rv-f">
          <span>{w.name}</span>
          <input
            value={name}
            maxLength={60}
            autoComplete="name"
            onChange={(e) => {
              setErr('')
              setName(e.target.value)
            }}
          />
          <small>{w.nameHint}</small>
        </label>
      )}
      {live.length > 1 && (
        <button
          type="button"
          className="rv-line"
          onClick={() => {
            const x = first()
            setErr('')
            setN((o) => ({ ...o, ...Object.fromEntries(live.map((f) => [f.id, x])) }))
          }}
        >
          {w.all}
        </button>
      )}
      {live.map((f) => {
        const x = n[f.id]
        return (
          <fieldset key={f.id} className="rv-fn">
            <legend>
              <b>{fnName(f, v.lang)}</b>
              <span>
                {shortDay(f.date, v.lang)}
                {f.time && `, ${time(f.time, v.lang)}`}
              </span>
            </legend>
            <div className="rv-yn">
              <button type="button" aria-pressed={!!x} onClick={() => put(f.id, x || first())}>
                {w.yes}
              </button>
              <button type="button" aria-pressed={x === 0} onClick={() => put(f.id, 0)}>
                {w.no}
              </button>
            </div>
            {!!x && (
              <div className="rv-n">
                <span>{w.people(x)}</span>
                {count(fnName(f, v.lang), x, (y) => put(f.id, y), 1, top)}
              </div>
            )}
          </fieldset>
        )
      })}
      {over > 0 && (
        <p className="rv-s" role="status">
          {w.over(seats, over)}
        </p>
      )}
      {most > 0 && (
        <fieldset className="rv-fn">
          <legend>
            <b>{w.food}</b>
          </legend>
          <div className="rv-n">
            <span>{w.veg}</span>
            <output>{most - J - (seen.meat ? M : 0)}</output>
          </div>
          <div className="rv-n">
            <span>{w.jain}</span>
            {count(w.jain, J, setJain, 0, most - (seen.meat ? M : 0))}
          </div>
          {seen.meat && (
            <div className="rv-n">
              <span>{w.meat}</span>
              {count(w.meat, M, setMeat, 0, most - J)}
            </div>
          )}
        </fieldset>
      )}
      <label className="rv-f">
        <span>{w.note}</span>
        <textarea
          rows={2}
          maxLength={200}
          value={note}
          placeholder={w.noteHint}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      {err && (
        <p className="rv-e" role="alert">
          {err}
        </p>
      )}
      <button type="button" className="rv-go" disabled={busy} onClick={go}>
        {busy ? w.sending : w.send}
      </button>
      {v.replyBy && <p className="rv-s">{w.by(day(v.replyBy, v.lang))}</p>}
    </div>
  )
}
