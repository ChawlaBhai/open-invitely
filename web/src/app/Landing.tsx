import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react'
import { KEEP_DAYS } from '../shared/config.mjs'
import { FN } from '../shared/names.mjs'
import { COLOR } from './editor-colors'
import { LANG, t } from './i18n'
import { door, type Door } from './portal'
import { Foot, Go, Mark, Nav, Rise, buzz, calm, cx, useTitle } from './ui'
import { HI, WorldCard } from './WorldCard'
import { WORLDS, pictures, worldLine, worldName } from './worlds'
import type { WorldMeta } from '../templates/kit'

/** A mix for the doorway: neighbours should not look alike, so kinds and moods take turns. */
function mixed(list: WorldMeta[], n: number) {
  const left = [...list],
    out: WorldMeta[] = []
  while (left.length && out.length < n) {
    const p = out.at(-1),
      i = p
        ? left
            .map((m, k) => [
              m.tags.filter((x) => p.tags.includes(x)).length + (m.kinds[0] === p.kinds[0] ? 0.5 : 0) + k * 0.01,
              k,
            ])
            .sort((a, b) => a[0] - b[0])[0][1]
        : 0
    out.push(...left.splice(i, 1))
  }
  return out
}

function Hero() {
  const list = useMemo(
      () =>
        mixed(
          WORLDS.filter((m) => pictures[m.id]),
          6,
        ),
      [],
    ),
    sec = useRef<HTMLElement>(null),
    can = useRef<HTMLCanvasElement>(null),
    slot = useRef<HTMLDivElement>(null),
    d = useRef<Door | null>(null),
    stage = useRef<HTMLDivElement>(null),
    [i, setI] = useState(0),
    [flat, setFlat] = useState(false),
    m = list[i % (list.length || 1)]
  useEffect(() => {
    if (!list.length || flat) return
    if (calm()) return setFlat(true)
    d.current = door(
      can.current!,
      sec.current!,
      slot.current!,
      list.map((x) => ({ top: `/previews/${x.id}-top${HI}.webp`, wide: `/previews/${x.id}-hero.webp` })),
      (k, g) => {
        setI(k)
        stage.current?.style.setProperty('--g1', String(g))
        stage.current?.toggleAttribute('data-in', g > 0.6)
      },
    )
    if (!d.current) setFlat(true)
    return () => {
      d.current?.stop()
      d.current = null
    }
  }, [list, flat])
  const step = (by: number) => {
    buzz(5)
    if (flat) setI((x) => (x + by + list.length) % list.length)
    else d.current?.nudge(by)
  }
  return (
    <section
      className={cx('hero', flat && 'flat')}
      ref={sec}
      style={{ '--n': Math.max(1, list.length) } as CSSProperties}
    >
      <div className="stage" ref={stage}>
        {!flat && <canvas ref={can} aria-hidden="true" />}
        <div className="hero-say">
          <h1>
            {LANG === 'hi' ? (
              <>
                ऐसा न्योता, जो ख़ुद एक <em>जश्न</em> है
              </>
            ) : (
              <>
                Invitations That Feel Like <em>Celebrations</em>
              </>
            )}
          </h1>
          <p>
            {t(
              'Not a card. A world your guests scroll through, sent on WhatsApp, where every family sees only the functions it is invited to.',
              'कार्ड नहीं, एक पूरी दुनिया, जिसमें मेहमान चलते जाते हैं। WhatsApp पर जाता है, और हर परिवार को वही कार्यक्रम दिखते हैं जिनमें उसका बुलावा है।',
            )}
          </p>
          <div className="rowp">
            <Go to="/create" kind="glow" size="big">
              {t('Make yours', 'अपना बनाइए')}
            </Go>
            <Go to="/worlds" kind="line" size="big">
              {t('See the worlds', 'दुनियाएँ देखिए')}
            </Go>
          </div>
        </div>
        <div className="slot" ref={slot}>
          {flat && m && <img src={`/previews/${m.id}-top${HI}.webp`} alt="" key={m.id} />}
        </div>
        {m && (
          <div className="cap">
            <button
              type="button"
              className="tog"
              onClick={() => step(-1)}
              aria-label={t('World before', 'पिछली दुनिया')}
            >
              <ArrowLeft size={20} />
            </button>
            <Link to={'/worlds/' + m.id} key={m.id}>
              <b>{worldName(m)}</b>
              <span>{worldLine(m)}</span>
            </Link>
            <button type="button" className="tog" onClick={() => step(1)} aria-label={t('Next world', 'अगली दुनिया')}>
              <ArrowRight size={20} />
            </button>
          </div>
        )}
        <div className="hint-down" aria-hidden="true">
          <ArrowDown size={18} />
          {t('Walk in', 'अंदर आइए')}
        </div>
      </div>
    </section>
  )
}

const F = ['haldi', 'mehendi', 'sangeet', 'wedding', 'reception'],
  FAMS: { n: [string, string]; f: string[]; k: number }[] = [
    { n: ['Bua ji and family', 'बुआ जी, सपरिवार'], f: F, k: 6 },
    { n: ['Sharma ji, next door', 'पड़ोस वाले शर्मा जी'], f: ['sangeet', 'reception'], k: 4 },
    { n: ['The office gang', 'दफ़्तर वाले'], f: ['reception'], k: 9 },
  ]
const WHEN: Record<string, [string, string]> = {
  haldi: ['Fri 26, 10:30 am', 'शुक्र 26, सुबह 10:30'],
  mehendi: ['Fri 26, 4 pm', 'शुक्र 26, शाम 4'],
  sangeet: ['Fri 26, 8 pm', 'शुक्र 26, रात 8'],
  wedding: ['Sat 27, 7 pm', 'शनि 27, शाम 7'],
  reception: ['Sun 28, 7:30 pm', 'रवि 28, शाम 7:30'],
}
function Families() {
  const [i, set] = useState(0),
    f = FAMS[i],
    touched = useRef(false),
    ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (calm()) return
    let on = false
    const o = new IntersectionObserver(
      ([e]) => {
        on = e.isIntersecting
      },
      { threshold: 0.5 },
    )
    o.observe(ref.current!)
    const tm = setInterval(() => {
      if (on && !touched.current) set((x) => (x + 1) % 3)
    }, 3200)
    return () => {
      o.disconnect()
      clearInterval(tm)
    }
  }, [])
  return (
    <section className="fam" ref={ref}>
      <div>
        <h2>
          {t('One wedding. Every family sees ', 'एक शादी। हर परिवार को दिखता है ')}
          <em>{t('its own.', 'अपना न्योता।')}</em>
        </h2>
        <p>
          {t(
            'Bua ji comes to everything. The office comes to the reception. Nobody has to explain it to anybody.',
            'बुआ जी हर कार्यक्रम में आएँगी। दफ़्तर वाले रिसेप्शन में। किसी को किसी से कुछ कहना नहीं पड़ता।',
          )}
        </p>
        <div className="fam-pick" role="group" aria-label={t('Try a family', 'कोई परिवार चुनिए')}>
          {FAMS.map((x, k) => (
            <button
              type="button"
              key={k}
              aria-pressed={i === k}
              onClick={() => {
                touched.current = true
                buzz(5)
                set(k)
              }}
            >
              {t(x.n[0], x.n[1])}
            </button>
          ))}
        </div>
        <p className="fine">{t('Made-up people, real behaviour.', 'लोग काल्पनिक हैं, काम असली है।')}</p>
      </div>
      <div className="pass" aria-live="polite">
        <p>
          {t('You are invited,', 'आपको न्योता है,')}
          <b key={i}>{t(f.n[0], f.n[1])}</b>
        </p>
        <ul>
          {F.map((k) => {
            const on = f.f.includes(k)
            return (
              <li key={k} className={cx(!on && 'gone')} aria-hidden={!on} style={{ '--h': COLOR[k] } as CSSProperties}>
                <div>
                  <b>{FN[k][LANG === 'hi' ? 1 : 0]}</b>
                  <span>{t(WHEN[k][0], WHEN[k][1])}</span>
                  <i>
                    <Check size={16} strokeWidth={3.5} />
                    {f.k}
                  </i>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
const Chat = () => (
  <section className="wa-sec">
    <div className="chat" aria-hidden="true">
      <div className="chat-h">
        <i>श</i>
        <b>{t('Sharma ji', 'शर्मा जी')}</b>
      </div>
      <Rise className="msg me" delay={80}>
        <div className="msg-card">
          <Mark />
          <b>{t('Kabir & Riya', 'कबीर और रिया')}</b>
        </div>
        {t(
          'Sharma ji and family, Kabir and Riya are getting married, and it would not be the same without you. This invitation is yours:',
          'शर्मा जी, सपरिवार, कबीर और रिया की शादी है, और आपके बिना यह अधूरी है। यह न्योता ख़ास आपके लिए है:',
        )}{' '}
        <u>invitely/i/kabir-riya</u>
      </Rise>
      <Rise className="msg" delay={520}>
        {t(
          'Arre wah! We opened the door ourselves. 4 of us, coming to both.',
          'अरे वाह! दरवाज़ा हमने ख़ुद खोला। हम 4 लोग, दोनों में आ रहे हैं।',
        )}
      </Rise>
    </div>
    <div>
      <h2>
        {t('Goes out on WhatsApp, ', 'WhatsApp पर जाता है, ')}
        <em>{t('from you.', 'आपकी तरफ़ से।')}</em>
      </h2>
      <p>
        {t(
          'The message is written, with their name in it. You tap send. Guests need no app, no login, and nobody asks for their number.',
          'संदेश पहले से लिखा होता है, उनके नाम के साथ। आप बस भेजिए। मेहमान को न ऐप चाहिए, न लॉगिन, और कोई उनका नंबर नहीं पूछता।',
        )}
      </p>
      <ul className="ticks">
        {[
          ['Three hundred families? One after another, two taps each', 'तीन सौ परिवार? एक के बाद एक, बस दो टैप'],
          ['Bua ji can send for her side, from her own phone', 'बुआ जी अपनी तरफ़ के न्योते अपने फ़ोन से भेजें'],
          [
            'The venue changed? The right families see old and new',
            'जगह बदली? सही परिवारों को पुराना और नया, दोनों दिखता है',
          ],
        ].map((x) => (
          <li key={x[0]}>
            <Check size={20} strokeWidth={3} />
            {t(x[0], x[1])}
          </li>
        ))}
      </ul>
    </div>
  </section>
)
function Plates() {
  const [n, set] = useState(1),
    ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let r = 0
    const o = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        o.disconnect()
        if (calm()) return
        const s = performance.now(),
          go = (x: number) => {
            const k = Math.min(1, (x - s) / 1500)
            set(1 - (1 - k) ** 4)
            if (k < 1) r = requestAnimationFrame(go)
          }
        r = requestAnimationFrame(go)
      },
      { threshold: 0.4 },
    )
    o.observe(ref.current!)
    return () => {
      o.disconnect()
      cancelAnimationFrame(r)
    }
  }, [])
  return (
    <section className="plates">
      <h2>
        {t('“How many plates?” ', '“कितनी थालियाँ?” ')}
        <em>{t('You will know.', 'आपको पता होगा।')}</em>
      </h2>
      <p>
        {t(
          'Every reply counts itself: how many, for which function, vegetarian, Jain or non-veg. One tap sends it to the caterer.',
          'हर जवाब अपने आप गिना जाता है: कितने लोग, किस कार्यक्रम में, शाकाहारी, जैन या मांसाहारी। एक टैप में केटरर को भेजिए।',
        )}
      </p>
      <div className="plate-row" ref={ref}>
        {(
          [
            ['sangeet', 142, 118, 24],
            ['wedding', 268, 221, 47],
            ['reception', 315, 262, 53],
          ] as const
        ).map(([k, all, veg, jain]) => (
          <div key={k} style={{ '--h': COLOR[k], '--v': (n * veg) / all } as CSSProperties}>
            <div className="plate">
              <b>{Math.round(all * n)}</b>
            </div>
            <h3>{FN[k][LANG === 'hi' ? 1 : 0]}</h3>
            <p>
              {Math.round(veg * n)} {t('veg', 'शाकाहारी')} · {Math.round(jain * n)} {t('Jain', 'जैन')}
            </p>
          </div>
        ))}
      </div>
      <p className="fine">{t('An example with made-up numbers.', 'यह एक उदाहरण है, गिनती काल्पनिक है।')}</p>
    </section>
  )
}
export function Wall({ list }: { list: WorldMeta[] }) {
  const c = [0, 1, 2, 3].map((k) => list.filter((_, i) => i % 4 === k))
  return (
    <div className="wall">
      {c.map((l, k) => (
        <div key={k}>
          {l.map((m) => (
            <WorldCard key={m.id} m={m} />
          ))}
        </div>
      ))}
    </div>
  )
}
export default function Landing() {
  useTitle(t('Animated invitations with replies', 'शादी और हर जश्न का न्योता, जवाब के साथ'))
  const shown = WORLDS.filter((m) => pictures[m.id])
  return (
    <>
      <Nav />
      <main id="main" className="land">
        <Hero />
        <section className="every">
          <h2>
            {t('Every invite, ', 'हर न्योता, ')}
            <em>{t('a world.', 'एक दुनिया।')}</em>
          </h2>
          <p>
            {t(
              'Doors that open, a train that arrives, a year that goes round the sun. Touch one.',
              'खुलते दरवाज़े, आती रेलगाड़ी, सूरज का चक्कर लगाता साल। किसी को छूकर देखिए।',
            )}
          </p>
          <Wall list={mixed(shown, 12)} />
          <p className="mid">
            <Go to="/worlds" kind="line" size="big">
              {t('All the worlds', 'सारी दुनियाएँ')}
              <ArrowRight size={20} />
            </Go>
          </p>
        </section>
        <Families />
        <Chat />
        <Plates />
        <p className="lock">
          <Lock size={18} />
          {t(
            `Guests need no account, and their numbers never leave your browser. Everything deletes itself ${KEEP_DAYS} days after the last function.`,
            `मेहमानों को अकाउंट नहीं बनाना पड़ता, और उनके नंबर आपके ब्राउज़र से बाहर नहीं जाते। आख़िरी कार्यक्रम के ${KEEP_DAYS} दिन बाद सब अपने आप मिट जाता है।`,
          )}
        </p>
        <section className="last">
          <h2>
            {t('Who are you ', 'किसे ')}
            <em>{t('calling over?', 'बुलाना है?')}</em>
          </h2>
          <Go to="/create" kind="glow" size="big">
            {t('Start with a name', 'एक नाम से शुरू कीजिए')}
          </Go>
        </section>
      </main>
      <Foot />
    </>
  )
}
