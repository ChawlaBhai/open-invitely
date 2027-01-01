import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Monitor, Smartphone } from 'lucide-react'
import { KIND, KINDS } from '../shared/names.mjs'
import type { Kind, Tag } from '../templates/kit'
import { LANG, t } from './i18n'
import { Sample } from './Live'
import { Btn, Foot, Go, Nav, cx, useTitle } from './ui'
import { WorldCard } from './WorldCard'
import { MOOD, TRADITION, WORLDS, pictures, world, worldLine, worldName } from './worlds'
import Missing from './Missing'
export default function Worlds() {
  useTitle(t('All worlds', 'सारी दुनियाएँ'))
  const [q, set] = useSearchParams(),
    kind = q.get('kind') as Kind | null,
    tr = q.get('from') as Tag | null,
    mood = q.get('mood') as Tag | null
  const put = (k: string, v: string) => {
      const n = new URLSearchParams(q)
      if (n.get(k) === v) n.delete(k)
      else n.set(k, v)
      set(n, { replace: true, preventScrollReset: true })
    },
    fits = (m: (typeof WORLDS)[number], skip?: string) =>
      (skip === 'kind' || !kind || m.kinds.includes(kind)) &&
      (skip === 'from' || !tr || m.tags.includes(tr)) &&
      (skip === 'mood' || !mood || m.tags.includes(mood))
  const list = useMemo(
      () =>
        WORLDS.filter((m) => fits(m)).sort(
          (a, b) =>
            +!!pictures[b.id] - +!!pictures[a.id] || (kind ? +(b.kinds[0] === kind) - +(a.kinds[0] === kind) : 0),
        ),
      [q],
    ),
    chips = (k: string, now: string | null, all: (readonly [string, string, string])[], n: (id: string) => number) => (
      <div className="chips scroll" role="group" aria-label={k}>
        {all
          .filter(([id]) => n(id) || id === now)
          .map(([id, en, hi]) => (
            <button type="button" key={id} className="chip" aria-pressed={now === id} onClick={() => put(k, id)}>
              {t(en, hi)}
            </button>
          ))}
      </div>
    )
  return (
    <>
      <Nav />
      <main className="gallery" id="main">
        <h1>
          {t('Pick a ', 'एक ')}
          <em>{t('world', 'दुनिया')}</em>
          {t('', ' चुनिए')}
        </h1>
        <div className="filters">
          {chips(
            'kind',
            kind,
            KINDS.map((k) => [k, KIND[k][0], KIND[k][1]] as const),
            (id) => WORLDS.filter((m) => fits(m, 'kind') && m.kinds.includes(id as Kind)).length,
          )}
          {chips(
            'mood',
            mood,
            MOOD,
            (id) => WORLDS.filter((m) => fits(m, 'mood') && m.tags.includes(id as Tag)).length,
          )}
          {chips(
            'from',
            tr,
            TRADITION,
            (id) => WORLDS.filter((m) => fits(m, 'from') && m.tags.includes(id as Tag)).length,
          )}
        </div>
        <p className="found" role="status">
          {list.length === 1 ? t('1 world', '1 दुनिया') : t(`${list.length} worlds`, `${list.length} दुनियाएँ`)}
          {(kind || tr || mood) && (
            <Btn kind="plain" size="small" onClick={() => set({}, { replace: true })}>
              {t('Show all', 'सब दिखाइए')}
            </Btn>
          )}
        </p>
        {list.length ? (
          <div className="ggrid">
            {list.map((m, i) => (
              <WorldCard key={m.id} m={m} eager={i < 4} kind={kind} />
            ))}
          </div>
        ) : (
          <p className="lead">
            {t(
              'No world is all of that at once. Take one filter away.',
              'इतनी सारी बातें एक साथ किसी दुनिया में नहीं हैं। एक चुनाव हटाइए।',
            )}
          </p>
        )}
      </main>
      <Foot />
    </>
  )
}
const kindNowOf = (m: { kinds: Kind[] }, k: Kind) => (m.kinds.includes(k) ? k : m.kinds[0])
export function OneWorld() {
  const { id } = useParams(),
    [q] = useSearchParams(),
    asked = q.get('kind') as Kind | null,
    m = world(id),
    [wide, setWide] = useState(false),
    go = useNavigate(),
    i = WORLDS.findIndex((x) => x.id === id),
    [desk, setDesk] = useState(false),
    kinds = m?.kinds ?? [],
    [k, setK] = useState<Kind>(asked && kinds.includes(asked) ? asked : (kinds[0] ?? 'wedding'))
  useTitle(m ? worldName(m) : t('Not found', 'नहीं मिला'))
  useEffect(() => setDesk(innerWidth > 900), [])
  useEffect(() => {
    if (m && !m.kinds.includes(k)) setK(m.kinds[0])
  }, [id])
  const made = m && kindNowOf(m, k) !== m.kinds[0] ? `&k=${kindNowOf(m, k)}` : ''
  if (!m) return <Missing />
  const at = (n: number) => WORLDS[(i + n + WORLDS.length) % WORLDS.length].id,
    kindNow = m.kinds.includes(k) ? k : m.kinds[0]
  return (
    <div className={cx('one', wide && 'wide')} style={{ '--a': m.accent } as React.CSSProperties}>
      <Nav quiet>
        <Link to="/worlds" className="back-mine">
          {t('All worlds', 'सारी दुनियाएँ')}
        </Link>
      </Nav>
      <main id="main">
        <div className="one-say">
          <h1>{worldName(m)}</h1>
          <p>{worldLine(m)}</p>
          {m.kinds.length > 1 && (
            <div className="chips tight" role="group" aria-label={t('See it for', 'इसके लिए देखिए')}>
              {m.kinds.map((x) => (
                <button type="button" key={x} className="chip" aria-pressed={kindNow === x} onClick={() => setK(x)}>
                  {KIND[x][LANG === 'hi' ? 1 : 0]}
                </button>
              ))}
            </div>
          )}
          <div className="rowp">
            <Go to={'/create?w=' + m.id + made} kind="glow" size="big">
              {t('Use this world', 'यही दुनिया लीजिए')}
            </Go>
          </div>
          {desk && (
            <div className="rowp">
              <Btn kind="line" onClick={() => setWide(!wide)}>
                {wide ? <Smartphone size={19} /> : <Monitor size={19} />}
                {wide
                  ? t('As a phone shows it', 'फ़ोन पर कैसा दिखता है')
                  : t('As a computer shows it', 'कंप्यूटर पर कैसा दिखता है')}
              </Btn>
            </div>
          )}
          <div className="rowp pager">
            <button
              type="button"
              className="tog"
              onClick={() => go('/worlds/' + at(-1))}
              aria-label={t('World before', 'पिछली दुनिया')}
            >
              <ArrowLeft size={20} />
            </button>
            <button
              type="button"
              className="tog"
              onClick={() => go('/worlds/' + at(1))}
              aria-label={t('Next world', 'अगली दुनिया')}
            >
              <ArrowRight size={20} />
            </button>
          </div>
          <p className="fine">
            {t(
              'Kabir, Riya and everybody else here are made up. Scroll inside the picture.',
              'कबीर, रिया और यहाँ के सारे लोग काल्पनिक हैं। तस्वीर के अंदर स्क्रॉल कीजिए।',
            )}
          </p>
        </div>
        <div className="phone">
          <div className="phone-in">
            {wide ? (
              <iframe className="raw" src={`/frame?w=${m.id}&l=${LANG}&k=${kindNow}`} title={worldName(m)} />
            ) : (
              <Sample key={m.id + kindNow} id={m.id} kind={kindNow} />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
