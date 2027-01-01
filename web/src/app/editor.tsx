/** The parts an event is written with. The same ones make a new invitation and change a sent one. */
import { useMemo, useRef, useState, type CSSProperties, type DragEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  CalendarDays,
  ChevronDown,
  Clock,
  ImagePlus,
  MapPin,
  Plus,
  RotateCcw,
  Shirt,
  Star,
  StickyNote,
  Trash2,
} from 'lucide-react'
import { MAX_FNS, MAX_STORY, TONES, type EventFn } from '../shared/fields.mjs'
import { PHOTO } from '../shared/config.mjs'
import { FN, OFFER, SETS, fnName } from '../shared/names.mjs'
import { dayNo, month, shortDay, time, today, weekday } from '../shared/when.mjs'
import type { Kind } from '../templates/kit'
import { wrong } from './api'
import { COLOR } from './editor-colors'
import { LANG, t } from './i18n'
import { newId, type Draft } from './store'
import { Btn, Chips, Field, Step, Switch, buzz, cx, toast } from './ui'
import { Peek } from './WorldCard'
import { WORLDS, forKind, pictures, worldName } from './worlds'

export type Bad = { wrong: string; fn?: string } | null
export interface Part {
  d: Draft
  set: (p: Partial<Draft>) => void
  bad?: Bad
}
const err = (bad: Bad | undefined, ...keys: string[]) =>
  bad && keys.includes(bad.wrong) && !bad.fn ? wrong(bad.wrong) : null
export { COLOR } from './editor-colors'
export const TONE: Record<string, [string, string, string]> = {
  yellow: ['#ffd23f', 'Yellow', 'पीला'],
  orange: ['#ff8c2e', 'Orange', 'नारंगी'],
  red: ['#d92b3a', 'Red', 'लाल'],
  pink: ['#ff6fae', 'Pink', 'गुलाबी'],
  purple: ['#8f4fe0', 'Purple', 'बैंगनी'],
  blue: ['#2f6fed', 'Blue', 'नीला'],
  peacock: ['#007f8b', 'Peacock', 'मोरपंखी'],
  green: ['#2fa35a', 'Green', 'हरा'],
  white: ['#ffffff', 'White', 'सफ़ेद'],
  cream: ['#f4e3c1', 'Cream', 'क्रीम'],
  gold: ['#c79a3b', 'Gold', 'सुनहरा'],
  black: ['#1c1822', 'Black', 'काला'],
}
const TIMES: Record<string, string[]> = {
  mehendi: ['11:00', '16:00', '18:00'],
  haldi: ['09:30', '10:30', '11:30'],
  sangeet: ['19:00', '19:30', '20:00'],
  wedding: ['11:00', '19:00', '20:00'],
  muhurtham: ['06:30', '07:30', '09:00'],
  anandkaraj: ['09:30', '10:30'],
  nikah: ['17:00', '19:00'],
  walima: ['13:00', '20:00'],
  reception: ['19:00', '19:30', '20:00'],
  ceremony: ['10:30', '16:00'],
  puja: ['08:30', '10:00', '18:30'],
  grihapravesh: ['07:30', '09:30', '11:00'],
  lunch: ['12:30', '13:00'],
  dinner: ['19:30', '20:00'],
  cake: ['18:00', '19:00'],
  godhbharai: ['11:00', '16:00'],
  naming: ['10:00', '11:00'],
  party: ['17:00', '19:00', '20:00'],
}
const short = (d: string) => (LANG === 'hi' ? weekday(d, LANG).replace('वार', '') : weekday(d, LANG).slice(0, 3))
const shift = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10)

const ASKS: Record<Kind, { a: [string, string]; b?: [string, string]; ea: [string, string]; eb?: [string, string] }> = {
  wedding: {
    a: ['One name', 'पहला नाम'],
    b: ['The other name', 'दूसरा नाम'],
    ea: ['Kabir', 'कबीर'],
    eb: ['Riya', 'रिया'],
  },
  engagement: {
    a: ['One name', 'पहला नाम'],
    b: ['The other name', 'दूसरा नाम'],
    ea: ['Kabir', 'कबीर'],
    eb: ['Riya', 'रिया'],
  },
  anniversary: {
    a: ['One name', 'पहला नाम'],
    b: ['The other name', 'दूसरा नाम'],
    ea: ['Sunita', 'सुनीता'],
    eb: ['Rakesh', 'राकेश'],
  },
  birthday: { a: ['Whose birthday is it?', 'किसका जन्मदिन है?'], ea: ['Zara', 'ज़ारा'] },
  baby: {
    a: ['Mother, father, or the baby', 'माँ, पिता या नन्हे का नाम'],
    b: ['One more name', 'एक और नाम'],
    ea: ['Meera', 'मीरा'],
    eb: ['Arjun', 'अर्जुन'],
  },
  housewarming: {
    a: ['Whose new home?', 'किसका नया घर है?'],
    b: ['One more name', 'एक और नाम'],
    ea: ['Nisha', 'निशा'],
    eb: ['Rahul', 'राहुल'],
  },
  puja: { a: ['Whose puja?', 'पूजा किसके यहाँ है?'], ea: ['The Iyer family', 'अय्यर परिवार'] },
  party: {
    a: ['Who is throwing it?', 'पार्टी कौन दे रहा है?'],
    b: ['One more name', 'एक और नाम'],
    ea: ['Zara', 'ज़ारा'],
    eb: ['Kabir', 'कबीर'],
  },
}
const pick = (x: [string, string]) => t(x[0], x[1])
export function Names({ d, set, bad }: Part) {
  const k = ASKS[d.kind]
  return (
    <div className="two">
      <Field
        label={pick(k.a)}
        value={d.a}
        set={(a) => set({ a })}
        maxLength={40}
        placeholder={pick(k.ea)}
        err={err(bad, 'a')}
        autoCapitalize="words"
      />
      {k.b && (
        <Field
          label={pick(k.b)}
          value={d.b}
          set={(b) => set({ b })}
          maxLength={40}
          placeholder={pick(k.eb!)}
          err={err(bad, 'b')}
          opt={['baby', 'housewarming', 'party'].includes(d.kind)}
          autoCapitalize="words"
        />
      )}
      {['birthday', 'anniversary'].includes(d.kind) && (
        <Field
          label={
            d.kind === 'birthday'
              ? t('Turning how old?', 'कितने साल के होंगे?')
              : t('How many years together?', 'साथ के कितने साल?')
          }
          value={String(d.age ?? '')}
          set={(age) => set({ age: age.replace(/\D/g, '').slice(0, 3) })}
          inputMode="numeric"
          opt
          err={err(bad, 'age')}
        />
      )}
    </div>
  )
}

/** ---- functions: one tap adds one, everything stays in its day, one is open at a time */
export const blankFn = (kind: string, more: Partial<EventFn> = {}): EventFn => ({
  id: newId(),
  kind,
  name: '',
  date: '',
  time: '',
  place: '',
  addr: '',
  map: '',
  dress: '',
  tone: '',
  note: '',
  off: false,
  ...more,
})
export const startFns = (
  kind: Kind,
  set: string,
  m: { date: string; time: string; place: string; addr: string; map: string },
) =>
  (SETS[kind][set] ?? Object.values(SETS[kind])[0]).map(([k, n, main]) =>
    blankFn(k, {
      date: m.date ? shift(m.date, n) : '',
      ...(main ? { time: m.time, place: m.place, addr: m.addr, map: m.map } : {}),
    }),
  )
const SETNAME: Record<string, [string, string]> = {
  north: ['North Indian', 'उत्तर भारतीय'],
  south: ['South Indian', 'दक्षिण भारतीय'],
  nikah: ['Nikah', 'निकाह'],
  sikh: ['Sikh', 'सिख'],
  church: ['Church', 'चर्च'],
  one: ['One function', 'एक ही कार्यक्रम'],
  shower: ['Godh Bharai', 'गोद भराई'],
  naming: ['Naming', 'नामकरण'],
}
const missing = (f: EventFn) =>
  !f.date
    ? t('Which day?', 'किस दिन?')
    : !f.time
      ? t('Add the time', 'समय लिखिए')
      : !f.place
        ? t('Add the place', 'जगह लिखिए')
        : ''

/** A picked day counts at once. A typed one counts when it is finished: the card moves to its new day, and would take the half typed date from under the fingers. */
function DayInput({ value, min, set }: { value: string; min: string; set: (v: string) => void }) {
  const [half, setHalf] = useState<string | null>(null),
    typing = useRef(false),
    done = () => {
      typing.current = false
      if (half !== null) {
        setHalf(null)
        if (half !== value) set(half)
      }
    }
  return (
    <input
      type="date"
      aria-label={t('Another day', 'कोई और दिन')}
      value={half ?? value}
      min={min}
      onKeyDown={(e) => {
        if (e.key === 'Enter') done()
        else if (e.key !== 'Tab') typing.current = true
      }}
      onPointerDown={() => {
        typing.current = false
      }}
      onBlur={done}
      onChange={(e) => {
        if (typing.current) setHalf(e.target.value)
        else set(e.target.value)
      }}
    />
  )
}
function FnCard({
  f,
  d,
  big,
  open,
  toggle,
  put,
  drop,
  bad,
  sent,
}: {
  f: EventFn
  d: Draft
  big: string
  open: boolean
  toggle: () => void
  put: (p: Partial<EventFn>) => void
  drop: () => void
  bad?: Bad
  sent?: boolean
}) {
  const mine = bad?.fn === f.id ? bad.wrong : '',
    e = (...k: string[]) => (k.includes(mine) ? wrong(mine) : null),
    base = big || f.date || today(Date.now() + 30 * 864e5),
    near = big ? [-3, -2, -1, 0, 1, 2].map((n) => shift(base, n)) : [],
    [map, setMap] = useState(!!f.map),
    now = today(Date.now())
  const places = [
      ...new Map(
        d.fns.filter((x) => x.id !== f.id && x.place && x.place !== f.place).map((x) => [x.place, x]),
      ).values(),
    ],
    need = missing(f),
    hue = COLOR[f.kind] ?? '#c9b8ff'
  return (
    <article
      className={cx('fnc', open && 'open', f.off && 'off', mine && 'bad')}
      style={{ '--h': hue } as CSSProperties}
      data-fn={f.kind}
      id={'fn-' + f.id}
    >
      <button
        type="button"
        className="fnc-top"
        aria-expanded={open}
        onClick={() => {
          buzz(5)
          toggle()
        }}
      >
        <span className="fnc-day">
          {f.date ? (
            <>
              <i>{short(f.date)}</i>
              <b>{dayNo(f.date)}</b>
            </>
          ) : (
            <b>?</b>
          )}
        </span>
        <span className="fnc-say">
          <b>{fnName(f, LANG)}</b>
          <span>
            {f.off ? (
              t('Called off', 'रद्द')
            ) : (
              <>
                {[time(f.time, LANG), f.place].filter(Boolean).join(' · ')}
                {need && (
                  <em>
                    {[f.time, f.place].some(Boolean) ? ' · ' : ''}
                    {need}
                  </em>
                )}
              </>
            )}
          </span>
        </span>
        <ChevronDown size={22} className="turn" />
      </button>
      {open && (
        <div className="fnc-in">
          {(f.kind === 'other' || f.name) && (
            <Field
              label={t('What is it called?', 'इसका नाम क्या है?')}
              value={f.name}
              set={(name) => put({ name })}
              maxLength={40}
              placeholder={t('Chai with Dadi', 'दादी के साथ चाय')}
              err={e('name')}
            />
          )}
          <div className={cx('row-i', e('date', 'past', 'far') && 'bad')}>
            <CalendarDays size={20} />
            <div>
              <p className="lab">{t('Day', 'दिन')}</p>
              {near.length > 0 && (
                <div className="days">
                  {near.map((x) => (
                    <button
                      type="button"
                      key={x}
                      disabled={x < now}
                      aria-pressed={x === f.date}
                      aria-label={shortDay(x, LANG)}
                      onClick={() => {
                        buzz(5)
                        put({ date: x })
                      }}
                    >
                      <i>{short(x)}</i>
                      <b>{dayNo(x)}</b>
                    </button>
                  ))}
                </div>
              )}
              <DayInput value={f.date} min={now} set={(date) => put({ date })} />
              {e('date', 'past', 'far') && (
                <p className="say-bad" role="alert">
                  {e('date', 'past', 'far')}
                </p>
              )}
            </div>
          </div>
          <div className="row-i">
            <Clock size={20} />
            <div>
              <p className="lab">{t('Time', 'समय')}</p>
              <div className="chips tight">
                {(TIMES[f.kind] ?? ['11:00', '17:00', '19:00']).map((x) => (
                  <button
                    type="button"
                    key={x}
                    className="chip"
                    aria-pressed={x === f.time}
                    onClick={() => {
                      buzz(5)
                      put({ time: x })
                    }}
                  >
                    {time(x, LANG)}
                  </button>
                ))}
                <input
                  type="time"
                  aria-label={t('Another time', 'कोई और समय')}
                  value={f.time}
                  onChange={(x) => put({ time: x.target.value })}
                />
              </div>
            </div>
          </div>
          <div className="row-i">
            <MapPin size={20} />
            <div>
              {places.length > 0 && !f.place && (
                <div className="chips tight same">
                  {places.map((x) => (
                    <button
                      type="button"
                      key={x.id}
                      className="chip"
                      onClick={() => {
                        buzz(5)
                        put({ place: x.place, addr: x.addr, map: x.map })
                      }}
                    >
                      {t(`Same as ${fnName(x, LANG)}: ${x.place}`, `${fnName(x, LANG)} वाली जगह: ${x.place}`)}
                    </button>
                  ))}
                </div>
              )}
              <Field
                label={t('Place', 'जगह')}
                value={f.place}
                set={(place) => put({ place })}
                maxLength={80}
                placeholder={t('Rose Lawn', 'रोज़ लॉन')}
              />
              <Field
                label={t('Address', 'पता')}
                value={f.addr}
                set={(addr) => put({ addr })}
                maxLength={160}
                placeholder={t('Ajmer Road, Jaipur', 'अजमेर रोड, जयपुर')}
              />
              {map || f.map ? (
                <Field
                  label={t('Link from Google Maps', 'Google Maps का लिंक')}
                  value={f.map}
                  set={(m) => put({ map: m.trim() })}
                  type="url"
                  inputMode="url"
                  maxLength={400}
                  err={e('map')}
                  note={t('In Maps: Share, then Copy link.', 'Maps में: शेयर, फिर लिंक कॉपी।')}
                />
              ) : (
                <button type="button" className="more" onClick={() => setMap(true)}>
                  {t('Paste an exact map link', 'मैप का सही लिंक चिपकाइए')}
                </button>
              )}
            </div>
          </div>
          <div className="row-i">
            <Shirt size={20} />
            <div>
              <Field
                label={t('What to wear', 'क्या पहनें')}
                opt
                value={f.dress}
                set={(dress) => put({ dress })}
                maxLength={80}
                placeholder={t('Yellow, and nothing you love too much', 'पीला, और जो ख़राब हो तो दुख न हो')}
              />
              <div className="tones" role="group" aria-label={t('Colour', 'रंग')}>
                {TONES.map((x) => (
                  <button
                    type="button"
                    key={x}
                    aria-pressed={f.tone === x}
                    aria-label={t(TONE[x][1], TONE[x][2])}
                    style={{ background: TONE[x][0] }}
                    onClick={() => {
                      buzz(5)
                      put({ tone: f.tone === x ? '' : x })
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="row-i">
            <StickyNote size={20} />
            <div>
              <Field
                label={t('One more line', 'एक और बात')}
                opt
                value={f.note}
                set={(note) => put({ note })}
                maxLength={160}
                placeholder={t('Pheras at 11:45 at night', 'फेरे रात 11:45 बजे')}
              />
            </div>
          </div>
          <div className="fnc-end">
            {sent && (
              <Btn kind="plain" onClick={() => put({ off: !f.off })}>
                {f.off ? <RotateCcw size={18} /> : <Ban size={18} />}
                {f.off ? t('It is on after all', 'यह अब होगा') : t('Call it off', 'रद्द कीजिए')}
              </Btn>
            )}
            <Btn kind="plain" onClick={drop}>
              <Trash2 size={18} />
              {t('Take it out', 'हटाइए')}
            </Btn>
            <Btn kind="soft" onClick={toggle}>
              {t('Done', 'हो गया')}
            </Btn>
          </div>
        </div>
      )}
    </article>
  )
}
export function Functions({
  d,
  set,
  bad,
  main,
  setKey,
  swap,
  sent,
}: Part & { main: string; setKey?: string; swap?: (k: string) => void; sent?: boolean }) {
  const [open, setOpen] = useState<string | null>(null),
    [last, setLast] = useState<EventFn | null>(null),
    was = useRef<string | undefined>(undefined)
  if (bad?.fn && was.current !== bad.fn + bad.wrong) {
    was.current = bad.fn + bad.wrong
    if (open !== bad.fn) queueMicrotask(() => setOpen(bad.fn!))
  }
  const fns = useMemo(
      () =>
        [...d.fns].sort((x, y) =>
          ((x.date || '9') + (x.time || '99')).localeCompare((y.date || '9') + (y.time || '99')),
        ),
      [d.fns],
    ),
    offers = OFFER[d.kind].filter((k) => !d.fns.some((f) => f.kind === k)),
    days = [...new Set(fns.map((f) => f.date))],
    sets = Object.keys(SETS[d.kind])
  const add = (kind: string) => {
    buzz()
    if (d.fns.length >= MAX_FNS) return toast(wrong('many'))
    const f = blankFn(kind, { date: main })
    set({ fns: [...d.fns, f] })
    setOpen(f.id)
    setLast(null)
    requestAnimationFrame(() =>
      document.getElementById('fn-' + f.id)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
    )
  }
  const clash = fns.filter((f, i) => i && f.time && !f.off && fns[i - 1].date === f.date && fns[i - 1].time === f.time)
  return (
    <div className="fns">
      {swap && sets.length > 1 && (
        <Chips
          label={t('Start from', 'शुरुआत यहाँ से')}
          hide
          list={sets.map((k) => [k, pick(SETNAME[k])])}
          value={setKey ?? sets[0]}
          set={swap}
        />
      )}
      {days.map((day) => (
        <section key={day} className="fday">
          <h3>
            {day ? (
              <>
                {weekday(day, LANG)}{' '}
                <span>
                  {dayNo(day)} {month(day, LANG)}
                </span>
              </>
            ) : (
              t('No day yet', 'दिन तय नहीं')
            )}
          </h3>
          {fns
            .filter((f) => f.date === day)
            .map((f) => (
              <FnCard
                key={f.id}
                f={f}
                d={d}
                big={main}
                open={open === f.id}
                toggle={() => setOpen(open === f.id ? null : f.id)}
                bad={bad}
                sent={sent}
                put={(p) => set({ fns: d.fns.map((x) => (x.id === f.id ? { ...x, ...p } : x)) })}
                drop={() => {
                  setLast(f)
                  setOpen(null)
                  set({ fns: d.fns.filter((x) => x.id !== f.id) })
                }}
              />
            ))}
        </section>
      ))}
      {err(bad, 'fns', 'many') && (
        <p className="say-bad" role="alert">
          {err(bad, 'fns', 'many')}
        </p>
      )}
      {last && (
        <div className="undo" role="status">
          <span>{t(`${fnName(last, LANG)} is out.`, `${fnName(last, LANG)} हट गया।`)}</span>
          <Btn
            kind="line"
            size="small"
            onClick={() => {
              set({ fns: [...d.fns, last] })
              setLast(null)
            }}
          >
            {t('Put it back', 'वापस रखिए')}
          </Btn>
        </div>
      )}
      {clash.length > 0 && (
        <p className="hint">
          {t(
            `Two functions start at the same time on ${shortDay(clash[0].date, LANG)}. Is that right?`,
            `${shortDay(clash[0].date, LANG)} को दो कार्यक्रम एक ही समय पर हैं। क्या यह सही है?`,
          )}
        </p>
      )}
      <div className="adds">
        <p className="lab">{t('Tap to add', 'जोड़ने के लिए छुइए')}</p>
        <div className="chips">
          {offers.map((k) => (
            <button
              type="button"
              key={k}
              className="chip add"
              style={{ '--h': COLOR[k] } as CSSProperties}
              onClick={() => add(k)}
            >
              <Plus size={17} />
              {FN[k][LANG === 'hi' ? 1 : 0]}
            </button>
          ))}
          <button type="button" className="chip add" onClick={() => add('other')}>
            <Plus size={17} />
            {t('Something else', 'कुछ और')}
          </button>
        </div>
      </div>
    </div>
  )
}

export function WorldPick({ d, set, bad }: Part) {
  const [every, setEvery] = useState(false),
    fit = forKind(d.kind),
    list = [...(every || !fit.length ? WORLDS : fit)].sort((a, b) => +!!pictures[b.id] - +!!pictures[a.id])
  return (
    <div className="wpick">
      {err(bad, 'design') && (
        <p className="say-bad" role="alert">
          {err(bad, 'design')}
        </p>
      )}
      <div className="wgrid">
        {list.map((m, i) => (
          <button
            type="button"
            key={m.id}
            aria-pressed={m.id === d.design}
            onClick={() => {
              buzz()
              set({ design: m.id })
            }}
          >
            <Peek m={m} eager={i < 6} play={false} />
            <b>{worldName(m)}</b>
          </button>
        ))}
      </div>
      {fit.length > 0 && fit.length < WORLDS.length && (
        <Btn kind="line" onClick={() => setEvery(!every)}>
          {every ? t('Only the ones that fit', 'सिर्फ़ इस मौक़े वाली') : t('Show every world', 'सारी दुनियाएँ दिखाइए')}
        </Btn>
      )}
    </div>
  )
}

const SACRED: [string, string][] = [
  ['॥ श्री गणेशाय नमः ॥', 'Shri Ganesh'],
  ['ੴ', 'Ik Onkar'],
  ['بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'Bismillah'],
  ['॥ णमो अरिहंताणं ॥', 'Namokar'],
  ['உ', 'Pillaiyar suzhi'],
]
const PROMPTS: Record<string, [string, string, string, string][]> = {
  two: [
    ['How it began', 'शुरुआत', 'A shared auto, one umbrella, and a long argument.', 'एक ऑटो, एक छाता, और लंबी बहस।'],
    ['The moment', 'वह पल', 'Who asked, where, and what went wrong.', 'किसने पूछा, कहाँ, और क्या गड़बड़ हुई।'],
    ['The families', 'दोनों परिवार', 'The first meeting, and who cried.', 'पहली मुलाक़ात, और रोया कौन।'],
    ['What comes next', 'आगे क्या', 'A house, a dog, a very long trip.', 'एक घर, एक कुत्ता, एक लंबा सफ़र।'],
  ],
  one: [
    ['This year', 'इस साल', 'Learned pottery, killed two plants, saved one.', 'मिट्टी के बर्तन सीखे, दो पौधे सूखे, एक बचा।'],
    ['Known for', 'पहचान', 'Late to everything except food.', 'हर जगह देर से, खाने पर सबसे पहले।'],
    ['Best trip', 'सबसे अच्छा सफ़र', 'Kedarnath, in the rain.', 'केदारनाथ, बारिश में।'],
    ['Wish list', 'इच्छाएँ', 'Books, plants, no candles.', 'किताबें, पौधे, मोमबत्ती नहीं।'],
  ],
}
export function Story({ d, set }: Part) {
  const p = PROMPTS[['wedding', 'engagement', 'anniversary'].includes(d.kind) ? 'two' : 'one'],
    put = (i: number, x: Partial<{ title: string; text: string }>) =>
      set({ story: d.story.map((s, k) => (k === i ? { ...s, ...x } : s)) })
  return (
    <div className="story">
      {d.story.map((s, i) => (
        <div key={i} className="story-1">
          <Field
            label={t(`Title of part ${i + 1}`, `भाग ${i + 1} का शीर्षक`)}
            value={s.title}
            set={(title) => put(i, { title })}
            maxLength={60}
          />
          <Field
            label={t('What happened', 'क्या हुआ')}
            rows={3}
            value={s.text}
            set={(text) => put(i, { text })}
            maxLength={500}
            placeholder={pick([p[i % 4][2], p[i % 4][3]])}
          />
          <Btn kind="plain" size="small" onClick={() => set({ story: d.story.filter((_, k) => k !== i) })}>
            <Trash2 size={17} />
            {t('Take this part out', 'यह भाग हटाइए')}
          </Btn>
        </div>
      ))}
      {d.story.length < MAX_STORY && (
        <div className="chips">
          {p
            .filter((x) => !d.story.some((s) => s.title === (d.lang === 'hi' ? x[1] : x[0])))
            .map((x) => (
              <button
                type="button"
                key={x[0]}
                className="chip add"
                onClick={() => set({ story: [...d.story, { title: d.lang === 'hi' ? x[1] : x[0], text: '' }] })}
              >
                <Plus size={17} />
                {t(x[0], x[1])}
              </button>
            ))}
        </div>
      )}
    </div>
  )
}
export function Words({ d, set, bad }: Part) {
  return (
    <>
      <Field
        label={t('Who invites?', 'बुला कौन रहा है?')}
        opt
        rows={2}
        value={d.hosts}
        set={(hosts) => set({ hosts })}
        maxLength={160}
        placeholder={t('Kamla and Mohan Malhotra', 'श्रीमती कमला और श्री मोहन मल्होत्रा')}
      />
      <Field
        label={t('A line from you', 'आपकी तरफ़ से एक पंक्ति')}
        opt
        value={d.message}
        set={(message) => set({ message })}
        maxLength={80}
        placeholder={t('Come hungry, and bring your dancing shoes.', 'भूखे आइए, और नाचने वाले जूते पहनकर।')}
        note={`${[...d.message].length} / 80`}
      />
      <div className="chipset">
        <p className="lab">{t('First line, for blessings', 'सबसे ऊपर, आशीर्वाद की पंक्ति')}</p>
        <div className="chips tight">
          {SACRED.map(([s, n]) => (
            <button
              type="button"
              key={n}
              className="chip"
              aria-label={n}
              aria-pressed={d.invocation === s}
              onClick={() => set({ invocation: d.invocation === s ? '' : s })}
            >
              {s}
            </button>
          ))}
        </div>
        <Field
          label={t('Or your own words', 'या अपने शब्द')}
          opt
          value={d.invocation}
          set={(invocation) => set({ invocation })}
          maxLength={80}
        />
      </div>
      <Field
        label={t('Hashtag', 'हैशटैग')}
        opt
        value={d.hashtag}
        set={(hashtag) => set({ hashtag: hashtag.replace(/[#\s]/g, '') })}
        maxLength={80}
        placeholder="KabirKiRiya"
      />
      <Chips
        label={t('Language of the invitation', 'न्योते की भाषा')}
        list={[
          ['en', 'English'],
          ['hi', 'हिन्दी'],
        ]}
        value={d.lang}
        set={(lang) => set({ lang })}
      />
      <div className="line-sw">
        <div>
          <b>{t('Will there be non-veg food?', 'क्या मांसाहारी खाना भी होगा?')}</b>
          <span>
            {t(
              'Then guests are asked about it. Vegetarian and Jain are always asked.',
              'तब मेहमानों से पूछा जाएगा। शाकाहारी और जैन हमेशा पूछते हैं।',
            )}
          </span>
        </div>
        <Switch on={d.meat} set={(meat) => set({ meat })} label={t('Non-veg food', 'मांसाहारी खाना')} />
      </div>
      <Field
        label={t('Ask for replies by', 'जवाब कब तक चाहिए')}
        opt
        type="date"
        value={d.replyBy}
        set={(replyBy) => set({ replyBy })}
        min={today(Date.now())}
        err={err(bad, 'replyBy')}
      />
    </>
  )
}

/** Photos: tap, drop or paste. The order is the order in the invitation, the first one is the big one. */
export function Photos({
  urls,
  busy,
  add,
  move,
  drop,
  note,
}: {
  urls: string[]
  busy: number
  add: (f: File[]) => void
  move: (from: number, to: number) => void
  drop: (i: number) => void
  note?: string
}) {
  const [over, setOver] = useState(false),
    [at, setAt] = useState<number | null>(null),
    from = useRef<number | null>(null),
    input = useRef<HTMLInputElement>(null),
    left = PHOTO.most - urls.length - busy
  const take = (l: FileList | null) => {
    const f = [...(l ?? [])].filter((x) => x.type.startsWith('image/'))
    if (!f.length) return
    if (f.length > left) toast(wrong('photos'))
    if (left > 0) add(f.slice(0, left))
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    if (e.dataTransfer.files.length) take(e.dataTransfer.files)
  }
  return (
    <div
      className={cx('photos', over && 'over')}
      onDragOver={(e) => {
        e.preventDefault()
        if (from.current === null) setOver(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false)
      }}
      onDrop={onDrop}
      onPaste={(e) => take(e.clipboardData.files)}
    >
      <div className="pgrid">
        {urls.map((u, i) => (
          <div
            key={u}
            className={cx('pic', at === i && 'sel')}
            draggable
            onDragStart={() => {
              from.current = i
            }}
            onDragEnd={() => {
              from.current = null
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              if (from.current !== null) {
                e.stopPropagation()
                e.preventDefault()
                move(from.current, i)
                from.current = null
              }
            }}
          >
            <button
              type="button"
              onClick={() => setAt(at === i ? null : i)}
              aria-expanded={at === i}
              aria-label={t(`Photo ${i + 1}, change`, `तस्वीर ${i + 1}, बदलिए`)}
            >
              <img src={u} alt="" draggable={false} />
            </button>
            {i === 0 && (
              <i className="first">
                <Star size={14} fill="currentColor" />
                {t('First', 'पहली')}
              </i>
            )}
            {at === i && (
              <div className="pic-do">
                <button
                  type="button"
                  disabled={!i}
                  aria-label={t('Move left', 'पहले लाइए')}
                  onClick={() => {
                    move(i, i - 1)
                    setAt(i - 1)
                  }}
                >
                  <ArrowLeft size={20} />
                </button>
                <button
                  type="button"
                  aria-label={t('Remove', 'हटाइए')}
                  onClick={() => {
                    drop(i)
                    setAt(null)
                  }}
                >
                  <Trash2 size={20} />
                </button>
                <button
                  type="button"
                  disabled={i === urls.length - 1}
                  aria-label={t('Move right', 'बाद में रखिए')}
                  onClick={() => {
                    move(i, i + 1)
                    setAt(i + 1)
                  }}
                >
                  <ArrowRight size={20} />
                </button>
              </div>
            )}
          </div>
        ))}
        {Array.from({ length: busy }, (_, i) => (
          <div
            key={'b' + i}
            className="pic wait"
            role="status"
            aria-label={t('Getting the photo ready', 'तस्वीर तैयार हो रही है')}
          />
        ))}
        {left > 0 && (
          <button
            type="button"
            className={cx('padd', !urls.length && !busy && 'wide')}
            onClick={() => input.current?.click()}
          >
            <ImagePlus size={28} />
            <b>{urls.length ? t('Add', 'जोड़िए') : t('Choose photos', 'तस्वीरें चुनिए')}</b>
            {!urls.length && <span>{t('or drop them here, up to twelve', 'या यहाँ छोड़िए, बारह तक')}</span>}
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          take(e.target.files)
          e.target.value = ''
        }}
      />
      {note && <p className="hint">{note}</p>}
      {urls.length > 1 && (
        <p className="hint">
          {t(
            'Tap a photo to move or remove it. On a computer you can also drag.',
            'जगह बदलने या हटाने के लिए तस्वीर छुइए। कंप्यूटर पर खींच भी सकते हैं।',
          )}
        </p>
      )}
    </div>
  )
}
export const Heads = ({ value, set }: { value: number; set: (v: number) => void }) => (
  <Step
    label={t('How many are you expecting?', 'कितने लोगों की उम्मीद है?')}
    value={value}
    set={set}
    show={(n) =>
      n ? (n === 1 ? t('1 person', '1 व्यक्ति') : t(`${n} people`, `${n} लोग`)) : t('However many come', 'जितने भी आएँ')
    }
  />
)
