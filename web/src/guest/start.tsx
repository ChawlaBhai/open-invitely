/** What a guest opens: the world, full screen, with only their functions in it. The server wrote those into the page. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { NAME } from '../shared/config.mjs'
import type { Seen } from '../shared/fields.mjs'
import { fnName } from '../shared/names.mjs'
import { shortDay, time } from '../shared/when.mjs'
import { WORLDS } from '../templates'
import type { RsvpLook } from '../templates/kit'
import { RsvpForm, showReply, type Answer } from './Rsvp'
import { World } from './World'
import { W } from './words'
import '../app/fonts.css'
import './guest.css'
type Page = Seen & { link: string; gone?: boolean; still?: boolean; as?: 'story' | 'pdf' }
const page: Page = JSON.parse(document.getElementById('inv')!.textContent!),
  hold = (k: string, v?: string) => {
    try {
      if (v === undefined) return localStorage.getItem(k)
      localStorage.setItem(k, v)
    } catch {
      /* not allowed */
    }
    return null
  }

async function api(link: string, json?: unknown) {
  let r: Response
  try {
    r = await fetch(`/api/i/${link}${json ? '/reply' : ''}`, {
      method: json ? 'POST' : 'GET',
      headers: json ? { 'content-type': 'application/json' } : {},
      body: json ? JSON.stringify(json) : undefined,
    })
  } catch {
    throw new Error('offline')
  }
  const j = await r.json().catch(() => ({ error: 'again' }))
  if (!r.ok) throw new Error(j.error)
  return j
}

function Gone() {
  const l = /^hi/.test(navigator.language) ? 'hi' : 'en',
    w = W[l]
  return (
    <main className="g-gone" lang={l}>
      <i aria-hidden="true" />
      <h1>{w.gone}</h1>
      <p>{w.goneP}</p>
      <a href={l === 'hi' ? '/hi' : '/'}>{NAME}</a>
    </main>
  )
}

function Guest() {
  const [seen, set] = useState<Seen>(page),
    [link, setLink] = useState(page.link),
    [look, setLook] = useState<RsvpLook | null>(null),
    [news, setNews] = useState(false),
    [ask, setAsk] = useState(false),
    end = useRef<HTMLDivElement>(null),
    sent = useRef(false)
  // somebody who opens the open link for the first time has not seen the old version, so nothing has changed for them
  const v = seen.invite,
    w = W[v.lang],
    newest = Math.max(0, ...seen.news.map((x) => x.at)),
    stored = hold('invitely.news.' + page.link),
    known = stored === null && seen.anyone ? newest : +(stored ?? 0),
    [told, setTold] = useState(known >= newest)
  // somebody who answered on the open link before finds their own answer again
  useEffect(() => {
    document.documentElement.lang = v.lang
    if (!page.anyone) return
    if (stored === null) hold('invitely.news.' + page.link, String(newest))
    const mine = hold('invitely.i.' + page.link)
    if (mine)
      api(mine)
        .then((s: Seen) => {
          setLink(mine)
          set((o) => ({ ...o, reply: s.reply }))
        })
        .catch(() => {})
  }, [])
  const send = useCallback(
    async (a: Answer) => {
      const r = await api(link, { ...a, lang: v.lang })
      if (r.token) {
        hold('invitely.i.' + page.link, r.token)
        setLink(r.token)
      }
      sent.current = true
      set((o) => ({ ...o, reply: r.reply }))
      return r.reply
    },
    [link, v.lang],
  )
  // the reply form is drawn anew with the answer in it: only now is the thanks on the page
  useEffect(() => {
    if (!sent.current) return
    sent.current = false
    showReply(document.querySelector('#reply .rv'))
  }, [seen.reply])
  const live = useRef({ seen, send, link })
  live.current = { seen, send, link }
  const Form = useMemo(
    () =>
      ({ look: k }: { look: RsvpLook }) => (
        <div id="reply" className="g-reply">
          <RsvpForm
            look={k}
            seen={live.current.seen}
            send={(a) => live.current.send(a)}
            cal={(id) => `/i/${encodeURIComponent(live.current.link)}/${encodeURIComponent(id)}.ics`}
            onLook={setLook}
          />
        </div>
      ),
    [seen.reply],
  )
  // the way to the reply, for whoever does not scroll to the end: there after the first screen, away while the form or the links at the very end are in sight
  useEffect(() => {
    const go = () => {
      const r = document.getElementById('reply')?.getBoundingClientRect()
      setAsk(
        scrollY > innerHeight * 0.8 &&
          !!r &&
          (r.top > innerHeight * 0.9 || r.bottom < 0) &&
          (end.current?.getBoundingClientRect().top ?? 1e6) > innerHeight - 24,
      )
    }
    addEventListener('scroll', go, { passive: true })
    return () => removeEventListener('scroll', go)
  }, [])
  useEffect(() => {
    if (location.hash === '#reply') {
      let n = 0
      const i = setInterval(() => {
        const e = document.getElementById('reply')
        if (e) e.scrollIntoView({ block: 'start' })
        if (e && ++n > 3) clearInterval(i)
      }, 350)
      return () => clearInterval(i)
    }
  }, [])
  const other = v.lang === 'hi' ? 'en' : 'hi',
    worded = {
      date: (f: (typeof v.fns)[0]) => shortDay(f.date, v.lang),
      time: (f: (typeof v.fns)[0]) => time(f.time, v.lang),
      place: (f: (typeof v.fns)[0]) => f.place,
      addr: (f: (typeof v.fns)[0]) => f.addr,
    }
  return (
    <>
      <World
        id={seen.design}
        invite={v}
        form={Form}
        wait={
          <div className="g-wait" role="status" aria-label="…">
            <i />
          </div>
        }
      />
      <a
        className="g-lang"
        href={`?l=${other}`}
        lang={other}
        aria-label={other === 'hi' ? 'हिन्दी में देखिए' : 'Show in English'}
      >
        {other === 'hi' ? 'हिन्दी' : 'English'}
      </a>
      {seen.news.length > 0 && !told && (
        <aside className="g-news" role="status">
          <b>{w.changed}</b>
          {news && (
            <ul>
              {seen.news.map((x) => {
                const f = v.fns.find((y) => y.id === x.id)!
                return (
                  <li key={x.id}>
                    <strong>{fnName(f, v.lang)}</strong>
                    {x.off !== undefined && <span>{x.off ? w.off : w.on}</span>}
                    {!x.off &&
                      x.keys.map((k) => {
                        const now = worded[k as 'date'](f),
                          was = f.was?.[k as 'date']
                        return now ? (
                          <span key={k}>
                            {now}
                            {was && (
                              <>
                                {' '}
                                ({w.was} <del>{was}</del>)
                              </>
                            )}
                          </span>
                        ) : null
                      })}
                  </li>
                )
              })}
            </ul>
          )}
          <button
            type="button"
            onClick={() => {
              if (!news) return setNews(true)
              setTold(true)
              hold('invitely.news.' + page.link, String(newest))
            }}
          >
            {news ? w.ok : w.see}
          </button>
        </aside>
      )}
      {look && seen.open && !seen.reply && (
        <button
          type="button"
          className={ask ? 'g-ask on' : 'g-ask'}
          tabIndex={ask ? 0 : -1}
          aria-hidden={!ask}
          style={{ background: look.accent, color: look.onAccent }}
          onClick={() =>
            document.getElementById('reply')?.scrollIntoView({
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
              block: 'start',
            })
          }
        >
          {w.reply}
        </button>
      )}
      <div className="g-foot" ref={end}>
        <a href={v.lang === 'hi' ? '/hi' : '/'}>{w.made}</a>
        <a href={v.lang === 'hi' ? '/hi/create' : '/create'}>{w.yours}</a>
        <a href={v.lang === 'hi' ? '/hi/privacy' : '/privacy'}>{w.privacy}</a>
      </div>
    </>
  )
}

/** The page a story image or a PDF is taken of. */
function Still() {
  const v = page.invite,
    m = WORLDS.find((x) => x.id === page.design),
    hi = v.lang === 'hi',
    fns = v.fns.filter((f) => !f.off)
  useEffect(() => {
    document.documentElement.lang = v.lang
    const t0 = Date.now(),
      look = setInterval(async () => {
        const root = document.getElementById('root')!
        if (root.innerText.length < 20 && Date.now() - t0 < 15_000) return
        clearInterval(look)
        const cal = /^(Add to calendar|कैलेंडर में जोड़िए)$/
        document.querySelectorAll<HTMLElement>('a,button').forEach((a) => {
          if (cal.test(a.innerText.trim())) a.style.display = 'none'
        })
        await document.fonts.ready
        await Promise.all(
          [...document.images].map((i) => {
            i.loading = 'eager'
            return i.decode().catch(() => {})
          }),
        )
        await new Promise((ok) => setTimeout(ok, 900))
        await document.fonts.ready
        ;(window as unknown as { stillReady: boolean }).stillReady = true
      }, 120)
  }, [])
  const world = (
    <World
      id={page.design}
      invite={v}
      still
      form={({ look }) =>
        page.as === 'pdf' ? (
          <p
            style={{
              color: look.ink,
              background: look.paper,
              position: 'relative',
              zIndex: 3,
              borderRadius: 14,
              padding: '12px 18px',
              width: 'fit-content',
              maxWidth: '100%',
              margin: '0 auto',
              boxSizing: 'border-box',
              font: `600 17px/1.5 ${look.font ?? 'inherit'}`,
              textAlign: 'center',
            }}
          >
            {hi ? 'जो लिंक आपको मिला है, जवाब उसी पर दीजिए।' : 'Please reply on the link you were sent.'}
          </p>
        ) : null
      }
    />
  )
  // both names on one line while that stays large, else one under the other
  const line = 308 / (v.b ? (v.a.length + v.b.length + 3) * 0.43 : v.a.length * 0.53),
    size = Math.max(26, Math.min(52, line >= 38 ? line : 620 / (Math.max(v.a.length, v.b?.length ?? 0) + 2)))
  if (page.as === 'pdf') return <div className="g-pdf">{world}</div>
  return (
    <div className={m?.dark === false ? 'g-story day' : 'g-story'} style={{ '--a': m?.accent } as React.CSSProperties}>
      <div className="g-story-w" aria-hidden="true">
        {world}
      </div>
      <div className="g-story-t">
        <h1 style={{ fontSize: size }}>
          {v.a}
          {v.b && (
            <>
              {' '}
              <span>
                <i>{hi ? 'और' : '&'}</i> {v.b}
              </span>
            </>
          )}
        </h1>
        {fns.slice(0, 3).map((f) => (
          <p key={f.id}>
            <b>{fnName(f, v.lang)}</b>
            <span>
              {shortDay(f.date, v.lang)}
              {f.time && `, ${time(f.time, v.lang)}`}
            </span>
            {f.place && fns.length < 3 && <span>{f.place}</span>}
          </p>
        ))}
        {v.hashtag && <em>#{v.hashtag}</em>}
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(page.gone ? <Gone /> : page.still ? <Still /> : <Guest />)
