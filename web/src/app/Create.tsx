import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Baby, Cake, Eye, Flame, Gem, Heart, House, PartyPopper, Sparkles } from 'lucide-react'
import { cleanEvent } from '../shared/fields.mjs'
import { KIND, KINDS, SETS, title } from '../shared/names.mjs'
import { today } from '../shared/when.mjs'
import type { Kind } from '../templates/kit'
import { Trouble, call, say, wrong } from './api'
import { Functions, Names, Photos, Story, Words, WorldPick, startFns, type Bad } from './editor'
import { LANG, t } from './i18n'
import { Live, preview, useLocalPhotos } from './Live'
import { add, blobs, drop, get, newId, noRoom, put, shrink, useItem, useItems, type Draft, type Item } from './store'
import { Btn, Field, Nav, Sheet, Sure, buzz, calm, cx, toast, useTitle } from './ui'
import { Link } from 'react-router-dom'
import { WORLDS, forKind, world, worldName } from './worlds'

const ICON: Record<Kind, typeof Heart> = {
  wedding: Gem,
  engagement: Heart,
  birthday: Cake,
  anniversary: Sparkles,
  baby: Baby,
  housewarming: House,
  puja: Flame,
  party: PartyPopper,
}
const STEPS = 5
const fresh = (kind: Kind, design: string): Draft => ({
  design,
  kind,
  lang: LANG,
  a: '',
  b: '',
  age: '',
  hosts: '',
  invocation: '',
  message: '',
  hashtag: '',
  ending: '',
  meat: false,
  story: [],
  fns: [],
  replyBy: '',
})
const NOMAIN = { date: '', time: '', place: '', addr: '', map: '' }
const HEAD: [string, string][] = [
  ['Who, and when?', 'किसका, और कब?'],
  ['Your functions', 'आपके कार्यक्रम'],
  ['Pick its world', 'इसकी दुनिया चुनिए'],
  ['Make it yours', 'इसे अपना बनाइए'],
  ['Ready?', 'तैयार?'],
]

function Start({ design, kind }: { design?: string; kind?: Kind }) {
  const go = useNavigate(),
    m = world(design),
    all = useItems(),
    open = Object.values(all)
      .filter((x) => !x.made && x.d)
      .sort((a, b) => b.at - a.at),
    [sure, setSure] = useState<Item | null>(null),
    name = (x: Item) => (x.d!.a ? title(x.d!, LANG) : KIND[x.d!.kind][LANG === 'hi' ? 1 : 0])
  const begin = (kind: Kind) => {
    buzz()
    const id = add({
      d: fresh(kind, m?.id ?? forKind(kind)[0]?.id ?? WORLDS[0]?.id ?? ''),
      main: { ...NOMAIN },
      set: Object.keys(SETS[kind])[0],
      step: 1,
      photos: [],
      design: m?.id,
    })
    go(`/create?x=${id}&s=1`)
  }
  return (
    <main className="start" id="main">
      <h1>
        {t('What are we', 'किस बात का')} <em>{t('celebrating?', 'जश्न है?')}</em>
      </h1>
      {m && (
        <p className="lead">
          {t(`In the world of ${m.name}. You can change it at any time.`, `${m.hi} की दुनिया में। कभी भी बदल सकते हैं।`)}
        </p>
      )}
      <div className="kinds">
        {KINDS.filter((k) => !m || m.kinds.includes(k))
          .sort((a, b) => +(b === kind) - +(a === kind))
          .map((k) => {
            const I = ICON[k]
            return (
              <button type="button" key={k} className={'kind k-' + k} onClick={() => begin(k)}>
                <I size={30} strokeWidth={1.9} />
                <b>{KIND[k][LANG === 'hi' ? 1 : 0]}</b>
              </button>
            )
          })}
      </div>
      {open.length > 0 && (
        <section className="drafts">
          <h2>{t('Not finished yet', 'अभी अधूरे')}</h2>
          {open.map((x) => (
            <div key={x.id} className="draft">
              <Link to={`/create?x=${x.id}&s=${x.step ?? 1}`}>
                <b>{name(x)}</b>
                <span>{t('Carry on', 'आगे बढ़ाइए')}</span>
              </Link>
              <Btn kind="plain" size="small" onClick={() => setSure(x)}>
                {t('Throw away', 'हटाइए')}
              </Btn>
            </div>
          ))}
        </section>
      )}
      {sure && (
        <Sure
          title={t('Throw this one away?', 'इसे हटा दें?')}
          text={t(
            `“${name(sure)}” is not finished. What you wrote for it, and its photos, will be gone from this phone. This cannot be undone.`,
            `“${name(sure)}” अभी अधूरा है। इसके लिए जो लिखा था और जो तस्वीरें जोड़ी थीं, सब इस फ़ोन से मिट जाएगा। यह वापस नहीं हो सकता।`,
          )}
          yes={t('Yes, throw it away', 'हाँ, हटाइए')}
          close={() => setSure(null)}
          run={() => drop(sure.id)}
        />
      )}
      {!m && (
        <p className="lead">
          <Link to="/worlds" className="under">
            {t('Or look through the worlds first', 'या पहले दुनियाएँ देखिए')}
          </Link>
        </p>
      )}
    </main>
  )
}

export default function Create() {
  useTitle(t('Make an invitation', 'न्योता बनाइए'))
  const [q] = useSearchParams(),
    it = useItem(q.get('x'))
  return it?.d ? (
    <Maker key={it.id} it={it} s={Math.min(STEPS, Math.max(1, +(q.get('s') ?? 1) || 1))} />
  ) : (
    <>
      <Nav quiet />
      <Start design={q.get('w') ?? undefined} kind={(q.get('k') as Kind) ?? undefined} />
    </>
  )
}

function Maker({ it, s }: { it: Item; s: number }) {
  const go = useNavigate(),
    d = it.d!,
    main = it.main ?? NOMAIN,
    [bad, setBad] = useState<Bad>(null),
    [busy, setBusy] = useState(0),
    [look, setLook] = useState(false),
    [making, setMaking] = useState(''),
    top = useRef<HTMLHeadingElement>(null),
    urls = useLocalPhotos(it.photos)
  const now = () => get(it.id)!,
    set = (p: Partial<Draft>) => {
      setBad(null)
      put(it.id, { d: { ...now().d!, ...p }, ...(p.fns ? { touched: true } : {}), title: '' })
    }
  const setMain = (p: Partial<typeof main>) => {
    setBad(null)
    const n = now(),
      m = { ...(n.main ?? NOMAIN), ...p },
      k = SETS[n.d!.kind][n.set ?? '']?.find((x) => x[2])?.[0]
    put(it.id, {
      main: m,
      d: {
        ...n.d!,
        fns: n.touched ? n.d!.fns.map((f) => (f.kind === k ? { ...f, ...p } : f)) : startFns(n.d!.kind, n.set ?? '', m),
      },
    })
  }
  const step = (n: number) => {
    put(it.id, { step: n })
    go(`/create?x=${it.id}&s=${n}`)
    scrollTo(0, 0)
  }
  useEffect(() => {
    setBad(null)
    scrollTo(0, 0)
    top.current?.focus({ preventScroll: true })
  }, [s])
  // on the last step the reason stands at the end, where the bar at the foot of a phone would hide it
  useEffect(() => {
    if (bad && s === STEPS)
      document
        .querySelector('.ready .say-bad')
        ?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' })
  }, [bad, s])
  const test = () =>
    cleanEvent({ ...d, age: d.age === '' ? undefined : d.age }, Date.now(), null, (id) =>
      WORLDS.some((m) => m.id === id),
    )
  const MINE: Record<number, string[]> = {
    1: ['a', 'b', 'age'],
    2: ['fns', 'many', 'name', 'date', 'past', 'far', 'time', 'map'],
    3: ['design'],
    4: ['replyBy'],
  }
  const next = () => {
    if (s === 1 && !main.date && !it.touched) {
      const w = test()
      return setBad(w.wrong && MINE[1].includes(w.wrong) ? (w as Bad) : { wrong: 'date' })
    }
    if (s === 1 && main.date && main.date < today(Date.now())) return setBad({ wrong: 'past' })
    const w = test()
    if (w.wrong && MINE[s]?.includes(w.wrong)) {
      setBad(w as Bad)
      buzz([20, 40, 20])
      requestAnimationFrame(() => document.querySelector('.say-bad,.field.bad')?.scrollIntoView({ block: 'center' }))
      return
    }
    step(s + 1)
  }
  const addPhotos = async (files: File[]) => {
    setBusy(files.length)
    for (const f of files) {
      try {
        const b = await shrink(f),
          id = 'l' + newId(10)
        await blobs.put(id, b)
        put(it.id, { photos: [...(now().photos ?? []), id] })
      } catch {
        toast(wrong('picture'))
      }
      setBusy((n) => n - 1)
    }
  }
  const order = (f: (l: string[]) => string[]) => put(it.id, { photos: f([...(now().photos ?? [])]) })
  async function make() {
    const w = test()
    if (w.wrong) {
      const at = +(Object.entries(MINE).find(([, l]) => l.includes(w.wrong))?.[0] ?? 1)
      step(at)
      return setTimeout(() => setBad(w as Bad), 60)
    }
    setMaking(t('Making your invitation', 'न्योता बन रहा है'))
    try {
      await call('PUT', 'event', { key: it.key, json: { data: w.data, start: true } })
      let lost = 0
      const list = it.photos ?? []
      for (const [i, id] of list.entries()) {
        setMaking(t(`Sending photo ${i + 1} of ${list.length}`, `तस्वीर ${i + 1} / ${list.length} जा रही है`))
        const b = await blobs.get(id)
        if (b)
          try {
            await call('POST', 'event/photo', { key: it.key, body: b })
          } catch (e) {
            lost++
            if (e instanceof Trouble && ['full', 'today', 'photos'].includes(e.code)) {
              toast(say(e))
              break
            }
          }
      }
      list.forEach((id) => blobs.del(id))
      put(it.id, {
        made: true,
        title: title(w.data!, LANG),
        design: w.data!.design,
        d: undefined,
        main: undefined,
        photos: undefined,
      })
      buzz([12, 60, 18])
      if (lost)
        toast(
          t(
            'Some photos did not arrive. You can add them again under Invitation.',
            'कुछ तस्वीरें नहीं पहुँचीं। न्योता वाले पन्ने से फिर जोड़ लीजिए।',
          ),
        )
      go(`/e?x=${it.id}&new`, { replace: true })
    } catch (e) {
      setMaking('')
      setBad({ wrong: e instanceof Trouble ? e.code : 'again', fn: e instanceof Trouble ? e.fn : undefined })
    }
  }
  const inv = preview(d, urls),
    big = main.date || d.fns.find((f) => f.date)?.date || '',
    live = <Live design={d.design} invite={inv} meat={d.meat} />
  return (
    <div className="maker">
      <Nav quiet>
        <ol className="steps" aria-label={t('Steps', 'क़दम')}>
          {HEAD.map((h, i) => (
            <li key={i}>
              <button
                type="button"
                aria-current={s === i + 1 ? 'step' : undefined}
                disabled={i + 1 > Math.max(s, it.step ?? 1)}
                onClick={() => step(i + 1)}
                aria-label={t(h[0], h[1])}
                className={cx(i + 1 < s && 'done')}
              />
            </li>
          ))}
        </ol>
      </Nav>
      <main className="maker-in" id="main">
        <form
          className="desk"
          onSubmit={(e) => {
            e.preventDefault()
            if (s < STEPS) next()
            else make()
          }}
          noValidate
        >
          <h1 ref={top} tabIndex={-1}>
            {t(HEAD[s - 1][0], HEAD[s - 1][1])}
          </h1>
          {s === 1 && (
            <>
              <Names d={d} set={set} bad={bad} />
              <div className="two pair">
                <Field
                  label={d.kind === 'wedding' ? t('The wedding day', 'शादी का दिन') : t('Which day?', 'किस दिन?')}
                  type="date"
                  min={today(Date.now())}
                  value={main.date}
                  set={(date) => setMain({ date })}
                  err={bad && !bad.fn && ['date', 'past'].includes(bad.wrong) ? wrong(bad.wrong) : null}
                />
                <Field label={t('Time', 'समय')} opt type="time" value={main.time} set={(time) => setMain({ time })} />
              </div>
              <Field
                label={t('Place', 'जगह')}
                opt
                value={main.place}
                set={(place) => setMain({ place })}
                maxLength={80}
                placeholder={t('Rose Lawn', 'रोज़ लॉन')}
              />
              <Field
                label={t('Address', 'पता')}
                opt
                value={main.addr}
                set={(addr) => setMain({ addr })}
                maxLength={160}
                placeholder={t('Ajmer Road, Jaipur', 'अजमेर रोड, जयपुर')}
              />
            </>
          )}
          {s === 2 && (
            <>
              <p className="lead">
                {t(
                  'Later, you choose which family is invited to which one.',
                  'बाद में आप चुनेंगे कि किस परिवार का बुलावा किसमें है।',
                )}
              </p>
              <Functions
                d={d}
                set={set}
                bad={bad}
                main={big}
                setKey={it.set}
                swap={(k) => put(it.id, { set: k, touched: false, d: { ...d, fns: startFns(d.kind, k, main) } })}
              />
            </>
          )}
          {s === 3 && (
            <>
              <p className="lead">
                {t(
                  'Tap one and your names walk in. Change it as often as you like, nothing is lost.',
                  'छूते ही आपके नाम उसमें आ जाते हैं। जितनी बार चाहें बदलिए, कुछ नहीं खोता।',
                )}
              </p>
              <WorldPick d={d} set={set} bad={bad} />
            </>
          )}
          {s === 4 && (
            <>
              <p className="lead">
                {t(
                  'All of this can wait. You can also come back to it after sending.',
                  'यह सब बाद में भी हो सकता है, भेजने के बाद भी।',
                )}
              </p>
              <section>
                <h2>{t('Photos', 'तस्वीरें')}</h2>
                <Photos
                  urls={urls}
                  busy={busy}
                  add={addPhotos}
                  move={(a, b) =>
                    order((l) => {
                      l.splice(b, 0, ...l.splice(a, 1))
                      return l
                    })
                  }
                  drop={(i) => {
                    const id = it.photos![i]
                    order((l) => l.filter((_, k) => k !== i))
                    blobs.del(id)
                  }}
                  note={t(
                    'Made smaller on your phone, without the place and time hidden inside.',
                    'आपके फ़ोन पर ही छोटी होती हैं, और उनमें छुपी जगह और समय हट जाता है।',
                  )}
                />
              </section>
              <section>
                <h2>{t('Words', 'शब्द')}</h2>
                <Words d={d} set={set} bad={bad} />
              </section>
              <section>
                <h2>{t('The story', 'कहानी')}</h2>
                <Story d={d} set={set} />
              </section>
            </>
          )}
          {s === 5 && <Ready it={it} bad={bad} step={step} />}
          {noRoom() && (
            <p className="say-bad">
              {t(
                'This phone will not let us save. Finish without closing this page.',
                'यह फ़ोन हमें कुछ रखने नहीं दे रहा। पन्ना बंद किए बिना पूरा कर लीजिए।',
              )}
            </p>
          )}
          <div className="bar">
            <Btn kind="plain" onClick={() => (s > 1 ? step(s - 1) : go('/create'))} aria-label={t('Back', 'पीछे')}>
              <ArrowLeft size={22} />
              <span className="wide-only">{t('Back', 'पीछे')}</span>
            </Btn>
            <Btn kind="line" className="eye" onClick={() => setLook(true)}>
              <Eye size={20} />
              {t('See it', 'देखिए')}
            </Btn>
            <Btn type="submit" kind={s === 5 ? 'glow' : 'main'} disabled={!!making}>
              {s === 5 ? t('Make it', 'बनाइए') : t('Next', 'आगे')}
              {s < 5 && <ArrowRight size={20} />}
            </Btn>
          </div>
        </form>
        <aside className="phone" aria-label={t('Live preview', 'अभी कैसा दिखता है')}>
          <div className="phone-in">{live}</div>
          <p>{worldName(world(d.design) ?? WORLDS[0])}</p>
        </aside>
      </main>
      {look && (
        <Sheet
          title={t('So far', 'अब तक')}
          close={() => setLook(false)}
          wide
          foot={<Btn onClick={() => setLook(false)}>{t('Back to writing', 'लिखने पर वापस')}</Btn>}
        >
          <div className="look">{live}</div>
        </Sheet>
      )}
      {making && (
        <div className="making" role="status">
          <i />
          <p>{making}</p>
        </div>
      )}
    </div>
  )
}
function Ready({ it, bad, step }: { it: Item; bad: Bad; step: (n: number) => void }) {
  const d = it.d!,
    m = world(d.design),
    n = d.fns.length,
    holes = d.fns.filter((f) => !f.time || !f.place).length
  return (
    <div className="ready">
      <p className="ready-t">{d.a ? title(d, LANG) : '…'}</p>
      <ul>
        <li>
          <button type="button" onClick={() => step(2)}>
            <b>{n === 1 ? t('1 function', '1 कार्यक्रम') : t(`${n} functions`, `${n} कार्यक्रम`)}</b>
            <span>
              {holes
                ? t(
                    `${holes} without a time or a place. That is fine, it is simply left out.`,
                    `${holes} में समय या जगह नहीं है। कोई बात नहीं, वह बस नहीं दिखेगा।`,
                  )
                : t('All with time and place', 'सबका समय और जगह तय')}
            </span>
          </button>
        </li>
        <li>
          <button type="button" onClick={() => step(3)}>
            <b>{m ? worldName(m) : '?'}</b>
            <span>{t('Change the world', 'दुनिया बदलिए')}</span>
          </button>
        </li>
        <li>
          <button type="button" onClick={() => step(4)}>
            <b>
              {(it.photos?.length ?? 0) === 1
                ? t('1 photo', '1 तस्वीर')
                : t(`${it.photos?.length ?? 0} photos`, `${it.photos?.length ?? 0} तस्वीरें`)}
            </b>
            <span>{t('Photos, words and the story', 'तस्वीरें, शब्द और कहानी')}</span>
          </button>
        </li>
      </ul>
      {bad && (
        <p className="say-bad" role="alert">
          {wrong(bad.wrong)}
        </p>
      )}
      <p className="hint">
        {t('Nobody sees it until you send it.', 'जब तक आप न भेजें, कोई नहीं देखता।')}{' '}
        <Link to="/privacy" target="_blank" className="under">
          {t('What is kept, and where', 'क्या रखा जाता है, और कहाँ')}
        </Link>
      </p>
    </div>
  )
}
