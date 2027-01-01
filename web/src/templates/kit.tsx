/** What every invitation world is built from. A world draws the record it is given. Who is invited to what, replies and corrections are decided outside it. */
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export type Kind = 'wedding' | 'engagement' | 'birthday' | 'anniversary' | 'baby' | 'housewarming' | 'puja' | 'party'
export interface Fn {
  id: string
  kind: string
  name: string
  date: string
  time?: string
  place?: string
  addr?: string
  map?: string
  dress?: string
  tone?: string
  note?: string
  off?: boolean
  /** what was printed before the host corrected it */ was?: Partial<Record<'date' | 'time' | 'place' | 'addr', string>>
}
export interface Invite {
  kind: Kind
  lang: 'en' | 'hi'
  a: string
  b?: string
  age?: number
  hosts?: string
  invocation?: string
  message?: string
  hashtag?: string
  replyBy?: string
  story: { title: string; text: string }[]
  photos: string[]
  fns: Fn[]
  guest?: { name: string; whole?: boolean; seats?: number }
}
export interface WorldMeta {
  id: string
  name: string
  hi: string
  line: string
  lineHi: string
  kinds: Kind[]
  tags: Tag[]
  accent: string
  dark: boolean
  order?: number
}
export type Tag =
  | 'traditional'
  | 'modern'
  | 'royal'
  | 'minimal'
  | 'floral'
  | 'cinematic'
  | 'playful'
  | 'destination'
  | 'south'
  | 'nikah'
  | 'sikh'
  | 'christian'
  | 'photo'
  | 'night'
  | '3d'
export interface WorldProps {
  invite: Invite
}

/** true while the page becomes a picture or a PDF: no motion, no pinned scenes, no 100vh, everything already visible. */
export const StillContext = createContext(false)
export const useStill = () => useContext(StillContext)
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** A tap where a world says "Open" or "Scroll": the page moves on with the browser's own scrolling, past a pinned scene to its end, else to the next part. Nothing is caught or held. */
export const onward = (from: Element | null) => {
  const r = from?.closest('section')?.getBoundingClientRect()
  if (!r) return
  const over = r.bottom - innerHeight,
    by = over > innerHeight * 0.25 ? over : r.bottom
  if (by > 4) scrollBy({ top: by, behavior: calm() ? 'auto' : 'smooth' })
}
/** Put on the line that says it: `<p className="x-cue" {...cue}>`. */
export const cue = {
  role: 'button',
  tabIndex: 0,
  onClick: (e: { currentTarget: Element }) => onward(e.currentTarget),
  onKeyDown: (e: { key: string; currentTarget: Element; preventDefault: () => void }) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onward(e.currentTarget)
    }
  },
} as const
/** The reply form comes from outside. A world gives it a place and its colours. */
export interface RsvpLook {
  accent: string
  onAccent: string
  ink: string
  paper: string
  line: string
  font?: string
  radius?: string
}
export const RsvpContext = createContext<(p: { look: RsvpLook }) => ReactNode>(() => null)
export const Rsvp = ({ look }: { look: RsvpLook }) => {
  const F = useContext(RsvpContext)
  return <F look={look} />
}

type RevealKind = 'up' | 'fade' | 'left' | 'right' | 'zoom' | 'clip' | 'blur'
const FROM: Record<RevealKind, CSSProperties> = {
  up: { opacity: 0, transform: 'translateY(32px)' },
  fade: { opacity: 0 },
  left: { opacity: 0, transform: 'translateX(-36px)' },
  right: { opacity: 0, transform: 'translateX(36px)' },
  zoom: { opacity: 0, transform: 'scale(.9)' },
  clip: { clipPath: 'inset(0 0 100% 0)' },
  blur: { opacity: 0, filter: 'blur(16px)' },
}
export function Reveal({
  children,
  kind = 'up',
  delay = 0,
  time = 800,
  className,
  style,
}: {
  children: ReactNode
  kind?: RevealKind
  delay?: number
  time?: number
  className?: string
  style?: CSSProperties
}) {
  const still = useStill(),
    ref = useRef<HTMLDivElement>(null)
  const [on, set] = useState(() => still || calm())
  useEffect(() => {
    if (on || !ref.current) return
    const o = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting || x.boundingClientRect.top < 0)) {
          set(true)
          o.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    o.observe(ref.current)
    return () => o.disconnect()
  }, [on])
  const t = `${time}ms cubic-bezier(.2,.7,.2,1) ${delay}ms`
  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        ...(on ? {} : FROM[kind]),
        transition: still ? undefined : `opacity ${t}, transform ${t}, clip-path ${t}, filter ${t}`,
      }}
    >
      {children}
    </div>
  )
}
/** 0 to 1 while the element travels through the screen, in the CSS variable --p. For a tall section with a sticky child use mode 'pin': 0 when its top touches the top, 1 when its end touches the end. Never catches or slows the finger. */
export function useScrub<T extends HTMLElement>(mode: 'pass' | 'pin' = 'pass', onP?: (p: number) => void) {
  const ref = useRef<T>(null),
    still = useStill(),
    cb = useRef(onP)
  cb.current = onP
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const put = (p: number) => {
      el.style.setProperty('--p', p.toFixed(4))
      cb.current?.(p)
    }
    if (still || calm()) {
      put(mode === 'pin' ? 1 : 0.5)
      return
    }
    let f = 0
    const go = () => {
      f = 0
      const r = el.getBoundingClientRect()
      put(
        Math.min(
          1,
          Math.max(
            0,
            mode === 'pin'
              ? -r.top / Math.max(1, r.height - innerHeight)
              : (innerHeight - r.top) / (innerHeight + r.height),
          ),
        ),
      )
    }
    const on = () => {
      f ||= requestAnimationFrame(go)
    }
    go()
    addEventListener('scroll', on, { passive: true, capture: true })
    addEventListener('resize', on)
    return () => {
      removeEventListener('scroll', on, { capture: true })
      removeEventListener('resize', on)
      cancelAnimationFrame(f)
    }
  }, [still, mode])
  return ref
}

const M = {
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
}
const D = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
}
/** A date in pieces. Keep `day month` together on one line: white-space: nowrap. */
export function when(iso: string, l: 'en' | 'hi' = 'en') {
  const [y, m, d] = iso.split('-').map(Number),
    w = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return {
    d,
    dd: String(d).padStart(2, '0'),
    mm: String(m).padStart(2, '0'),
    yy: String(y).slice(2),
    y,
    month: M[l][m - 1],
    mon: l === 'hi' ? M.hi[m - 1] : M.en[m - 1].slice(0, 3),
    weekday: D[l][w],
    long: `${d} ${M[l][m - 1]} ${y}`,
  }
}
export function clock(t: string | undefined, l: 'en' | 'hi' = 'en') {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number),
    h12 = h % 12 || 12,
    mm = m ? ':' + String(m).padStart(2, '0') : ''
  return l === 'hi'
    ? `${h < 4 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात'} ${h12}${mm} बजे`
    : `${h12}${mm} ${h < 12 ? 'am' : 'pm'}`
}
const FN: Record<string, [string, string]> = {
  roka: ['Roka', 'रोका'],
  engagement: ['Engagement', 'सगाई'],
  haldi: ['Haldi', 'हल्दी'],
  mehendi: ['Mehendi', 'मेहंदी'],
  sangeet: ['Sangeet', 'संगीत'],
  wedding: ['Wedding', 'विवाह'],
  pheras: ['Pheras', 'फेरे'],
  muhurtham: ['Muhurtham', 'मुहूर्तम'],
  nikah: ['Nikah', 'निकाह'],
  walima: ['Walima', 'वलीमा'],
  anandkaraj: ['Anand Karaj', 'आनंद कारज'],
  ceremony: ['Wedding ceremony', 'विवाह समारोह'],
  cocktail: ['Cocktail', 'कॉकटेल'],
  reception: ['Reception', 'रिसेप्शन'],
  party: ['Party', 'पार्टी'],
  cake: ['Cake cutting', 'केक'],
  dinner: ['Dinner', 'डिनर'],
  puja: ['Puja', 'पूजा'],
  godhbharai: ['Godh Bharai', 'गोद भराई'],
  naming: ['Naming ceremony', 'नामकरण'],
  grihapravesh: ['Griha Pravesh', 'गृह प्रवेश'],
  lunch: ['Lunch', 'भोज'],
}
const MAIN = [
  'wedding',
  'pheras',
  'muhurtham',
  'nikah',
  'anandkaraj',
  'ceremony',
  'engagement',
  'party',
  'puja',
  'godhbharai',
  'naming',
  'grihapravesh',
  'dinner',
]
const W = {
  en: {
    and: 'and',
    dress: 'Wear',
    map: 'Open map',
    cal: 'Add to calendar',
    events: 'The celebrations',
    story: 'Our story',
    photos: 'Photos',
    reply: 'Will you come?',
    save: 'Save the date',
    cancelled: 'Cancelled',
    changed: 'Changed',
    was: 'was',
    dear: 'Dear',
    family: 'and family',
    days: 'days',
    hours: 'hours',
    minutes: 'minutes',
    seconds: 'seconds',
    togo: 'to go',
    today: 'It is today!',
    done: 'Thank you for being there',
    scroll: 'Scroll',
    open: 'Open',
    from: 'With love from',
    turns: (n: number) => `turns ${n}`,
  },
  hi: {
    and: 'संग',
    dress: 'पहनावा',
    map: 'मैप खोलिए',
    cal: 'कैलेंडर में जोड़िए',
    events: 'कार्यक्रम',
    story: 'हमारी कहानी',
    photos: 'तस्वीरें',
    reply: 'आप आ रहे हैं?',
    save: 'तारीख़ याद रखिए',
    cancelled: 'रद्द',
    changed: 'बदल गया',
    was: 'पहले',
    dear: 'आदरणीय',
    family: 'सपरिवार',
    days: 'दिन',
    hours: 'घंटे',
    minutes: 'मिनट',
    seconds: 'सेकंड',
    togo: 'बाकी',
    today: 'आज ही है!',
    done: 'आने के लिए धन्यवाद',
    scroll: 'नीचे चलिए',
    open: 'खोलिए',
    from: 'प्यार सहित',
    turns: (n: number) => `${n} साल के हो रहे हैं`,
  },
}
const ASK: Record<Kind, [string, string]> = {
  wedding: ['are getting married', 'की शादी है'],
  engagement: ['are getting engaged', 'की सगाई है'],
  birthday: ['is having a birthday', 'का जन्मदिन है'],
  anniversary: ['are celebrating their anniversary', 'की सालगिरह है'],
  baby: ['invite you to bless the little one', 'नन्हे मेहमान को आशीर्वाद देने आइए'],
  housewarming: ['have a new home. Come see it', 'का नया घर है, ज़रूर आइए'],
  puja: ['invite you to the puja', 'पूजा में सादर आमंत्रित करते हैं'],
  party: ['are throwing a party', 'की पार्टी है'],
}
/** Everything a world prints, worded in its language. */
// On a printed or pictured invite a countdown would be wrong tomorrow, so it says this instead. Call read() inside a component.
export function read(v: Invite) {
  const l = v.lang,
    still = useContext(StillContext),
    fns = v.fns.map((f) => ({
      ...f,
      title: f.name || FN[f.kind]?.[l === 'hi' ? 1 : 0] || f.kind,
      when: when(f.date, l),
      at: clock(f.time, l),
      mapUrl:
        f.map ||
        (f.place
          ? 'https://www.google.com/maps/search/?api=1&query=' +
            encodeURIComponent([f.place, f.addr].filter(Boolean).join(', '))
          : ''),
      calUrl:
        'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
        encodeURIComponent(`${f.name || FN[f.kind]?.[0] || f.kind}: ${v.a}${v.b ? ' & ' + v.b : ''}`) +
        '&dates=' +
        stamp(f) +
        '&location=' +
        encodeURIComponent([f.place, f.addr].filter(Boolean).join(', ')),
    }))
  const main = fns.find((f) => MAIN.includes(f.kind) && !f.off) ?? fns.find((f) => !f.off) ?? fns[0]
  // what stands where the countdown was: on a day of theirs, between two of them (and in a picture, which is looked at on any day), and once all is over
  const day = new Date(Date.now() + 198e5).toISOString().slice(0, 10),
    on = fns.filter((f) => !f.off).map((f) => f.date),
    now =
      !still && on.includes(day)
        ? W[l].today
        : still || on.some((d) => d > day)
          ? l === 'hi'
            ? 'आपका इंतज़ार रहेगा'
            : 'We will be waiting for you'
          : W[l].done,
    L = { ...W[l], today: now, done: now }
  return {
    L,
    l,
    hi: l === 'hi',
    a: v.a,
    b: v.b ?? '',
    names: v.b ? `${v.a} ${l === 'hi' ? 'संग' : '&'} ${v.b}` : v.a,
    says: v.message?.trim() || '',
    does: ASK[v.kind][l === 'hi' ? 1 : 0],
    hosts: v.hosts?.trim() ?? '',
    invocation: v.invocation?.trim() ?? '',
    age: v.age ?? 0,
    fns,
    main,
    story: v.story.filter((s) => s.text.trim()),
    photos: v.photos.filter(Boolean).slice(0, 12),
    hashtag: v.hashtag?.replace(/^#/, '').trim() ?? '',
    to: v.guest ? `${v.guest.name}${v.guest.whole ? (l === 'hi' ? ' ' : ' ') + L.family : ''}` : '',
  }
}
export type FnView = ReturnType<typeof read>['fns'][number]
const stamp = (f: Fn) => {
  const d = f.date.replace(/-/g, '')
  if (!f.time) {
    const n = new Date(Date.parse(f.date) + 864e5).toISOString().slice(0, 10).replace(/-/g, '')
    return `${d}/${n}`
  }
  const a = new Date(Date.parse(`${f.date}T${f.time}:00+05:30`)),
    z = (x: Date) => x.toISOString().replace(/[-:]|\.\d+/g, '')
  return `${z(a)}/${z(new Date(+a + 72e5))}`
}
/** Days, hours, minutes, seconds to a function. `null` once it has begun. Stands still in a picture. */
export function useCountdown(f?: { date: string; time?: string }) {
  const still = useStill(),
    at = f ? Date.parse(`${f.date}T${f.time || '00:00'}:00+05:30`) : 0
  const calc = () => {
    const s = Math.floor((at - Date.now()) / 1000)
    return s <= 0
      ? null
      : {
          days: Math.floor(s / 86400),
          hours: Math.floor(s / 3600) % 24,
          minutes: Math.floor(s / 60) % 60,
          seconds: s % 60,
        }
  }
  const [t, set] = useState(calc)
  useEffect(() => {
    if (still) return
    const i = setInterval(() => set(calc()), 1000)
    return () => clearInterval(i)
  }, [at, still])
  return still ? null : t
}
/** What changed since the card was sent. Put it by the line it belongs to. */
export const Was = ({
  f,
  k,
  L,
  style,
}: {
  f: Fn
  k: 'date' | 'time' | 'place' | 'addr'
  L: { changed: string; was: string }
  style?: CSSProperties
}) =>
  f.was?.[k] ? (
    <small style={{ display: 'block', fontSize: 13, ...style }}>
      {L.changed}, {L.was} <del>{f.was[k]}</del>
    </small>
  ) : null

/** How long a word is on paper, in average letters: M and W take half as much again. Devanagari clusters count once. Use it to size names. */
export const breadth = (w: string) => {
  let g: string[]
  try {
    g = [...new Intl.Segmenter('hi').segment(w)].map((x) => x.segment)
  } catch {
    g = [...w]
  }
  return g.reduce((n, c) => n + (/[MW]/i.test(c) ? 1.5 : /[OQGDHN]/.test(c) ? 1.15 : 1), 0)
}

export const longest = (s: string) =>
  Math.max(
    0,
    ...s
      .replace(/\p{M}/gu, '')
      .split(/\s+/)
      .map((w) => [...w].length),
  )
/** A family name with one very long word (Venkatasubramanian) gets smaller type, so the word is never cut in two.
    `em` is how wide a letter is in this face, `room` the padding around the line in px, `vw` the usual size. */
export const wordFit = (s: string, em: number, room: number, vw: number, from = 12) => {
  const n = longest(s)
  return n < from
    ? undefined
    : { fontSize: `max(16px, min(44px, ${vw}vw, (100vw - ${room}px) / ${(n * em).toFixed(2)}))` }
}
/** Long couple names run the whole width of a phone: they start below the language button. */
export const below = (...names: string[]) => (longest(names.join(' ')) > 11 ? 14 : undefined)
