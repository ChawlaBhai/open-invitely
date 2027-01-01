import { FN, KINDS, TWO } from './names.mjs'
import { DAY, after, isDay, isTime, shortDay, time, today } from './when.mjs'

export const TONES = [
  'yellow',
  'orange',
  'red',
  'pink',
  'purple',
  'blue',
  'peacock',
  'green',
  'white',
  'cream',
  'gold',
  'black',
]
export const MAX_FNS = 12,
  MAX_SEATS = 40,
  SPARE = 6,
  NOT_SAID = 30,
  MAX_STORY = 4
export const FN_ID = /^[a-z0-9]{6}$/

/** One line of somebody's typing: no control signs, no signs that turn text around, no runs of spaces. */
export const line = (v, max) => {
  if (typeof v !== 'string') return ''
  return [
    ...v
      .normalize('NFC')
      .replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  ]
    .slice(0, max)
    .join('')
    .trim()
}
const lines = (v, max, rows) =>
  typeof v !== 'string'
    ? ''
    : [
        ...v
          .split('\n')
          .map((s) => line(s, max))
          .filter(Boolean)
          .slice(0, rows)
          .join('\n'),
      ]
        .slice(0, max)
        .join('')
        .trim()
const digits = (s) => s.replace(/[०-९]/g, (c) => c.charCodeAt(0) - 0x966)
const PHONE = /\+?(?:\d[\s().-]{0,3}){8,}/g
/** Guests' numbers are never kept here. One typed into a name or a note is taken out before it is stored. */
export const noPhone = (s) => {
  let out = s
  for (const m of [...digits(s).matchAll(PHONE)].reverse())
    out = out.slice(0, m.index) + out.slice(m.index + m[0].length)
  return out
    .replace(/[\s,;:(-]+$/, '')
    .replace(/\s+/g, ' ')
    .trim()
}
export const hasPhone = (s) => new RegExp(PHONE.source).test(digits(String(s ?? '')))
/** A map link is taken only from Google's or Apple's own maps. */
export const isMap = (s) => {
  try {
    const u = new URL(s)
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.port &&
      (['maps.app.goo.gl', 'maps.google.com', 'maps.google.co.in', 'maps.apple.com', 'maps.apple'].includes(
        u.hostname,
      ) ||
        (u.hostname === 'goo.gl' && u.pathname.startsWith('/maps')) ||
        (/^(www\.)?google\.(com|co\.in)$/.test(u.hostname) && u.pathname.startsWith('/maps')))
    )
  } catch {
    return false
  }
}
const whole = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null)
/** The readable part of a link: kabir-weds-riya. */
export const ending = (v) =>
  typeof v !== 'string'
    ? ''
    : v
        .normalize('NFKD')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 40)
        .replace(/^-+|-+$/g, '')
export const endingOf = (d) =>
  ending(d.ending) ||
  (ending(d.a) && (!d.b || ending(d.b))
    ? ending(d.b ? `${d.a}-${d.kind === 'wedding' ? 'weds' : 'and'}-${d.b}` : `${d.a}-${d.kind}`)
    : '')

/** An event as the host's phone sends it, checked and rewritten. Nothing passes that is not named here. `old` is what is stored now, `worlds` says which designs exist. */
export function cleanEvent(input, now, old = null, worlds = () => true) {
  if (!input || typeof input !== 'object') return { wrong: 'shape' }
  if (typeof input.design !== 'string' || !/^[a-z0-9-]{1,40}$/.test(input.design) || !worlds(input.design))
    return { wrong: 'design' }
  const d = {
    design: input.design,
    kind: KINDS.includes(input.kind) ? input.kind : null,
    lang: input.lang === 'hi' ? 'hi' : 'en',
  }
  if (!d.kind) return { wrong: 'kind' }
  d.a = line(input.a, 40)
  if (!d.a) return { wrong: 'a' }
  d.b = TWO[d.kind] === 'no' ? '' : line(input.b, 40)
  if (!d.b && TWO[d.kind] === 'must') return { wrong: 'b' }
  if (['birthday', 'anniversary'].includes(d.kind) && ![undefined, null, ''].includes(input.age)) {
    d.age = whole(+input.age, 1, 120)
    if (!d.age) return { wrong: 'age' }
  }
  d.hosts = lines(input.hosts, 160, 4)
  d.invocation = line(input.invocation, 80)
  d.message = line(input.message, 80)
  d.hashtag = line(input.hashtag, 80).replace(/[#\s]/g, '')
  d.ending = ending(input.ending)
  d.meat = input.meat === true
  d.story = (Array.isArray(input.story) ? input.story : [])
    .slice(0, MAX_STORY)
    .map((s) => ({ title: line(s?.title, 60), text: line(s?.text, 500) }))
    .filter((s) => s.text)
  if (!Array.isArray(input.fns) || !input.fns.length) return { wrong: 'fns' }
  if (input.fns.length > MAX_FNS) return { wrong: 'many' }
  const ids = new Set(),
    lo = today(now),
    hi = today(now + 1100 * DAY)
  d.fns = []
  for (const i of input.fns) {
    if (!i || typeof i !== 'object' || typeof i.id !== 'string' || !FN_ID.test(i.id) || ids.has(i.id))
      return { wrong: 'shape' }
    ids.add(i.id)
    const f = { id: i.id, kind: Object.hasOwn(FN, i.kind) ? i.kind : 'other', name: line(i.name, 40) }
    if (f.kind === 'other' && !f.name) return { wrong: 'name', fn: i.id }
    if (!isDay(i.date)) return { wrong: 'date', fn: i.id }
    f.date = i.date
    if ((f.date < lo || f.date > hi) && old?.fns.find((x) => x.id === f.id)?.date !== f.date)
      return { wrong: f.date < lo ? 'past' : 'far', fn: i.id }
    if (i.time && !isTime(i.time)) return { wrong: 'time', fn: i.id }
    f.time = i.time || ''
    f.place = line(i.place, 80)
    f.addr = line(i.addr, 160)
    f.dress = line(i.dress, 80)
    f.tone = TONES.includes(i.tone) ? i.tone : ''
    f.note = line(i.note, 160)
    f.map = line(i.map, 400)
    if (f.map && !isMap(f.map)) return { wrong: 'map', fn: i.id }
    f.off = i.off === true
    d.fns.push(f)
  }
  d.fns.sort((x, y) => (x.date + (x.time || '99')).localeCompare(y.date + (y.time || '99')))
  d.replyBy = ''
  if (input.replyBy) {
    if (!isDay(input.replyBy)) return { wrong: 'replyBy' }
    d.replyBy = input.replyBy
  }
  return { data: d }
}
export const lastDay = (d) =>
  d.fns
    .map((f) => f.date)
    .sort()
    .pop()
export const keepUntil = (d, days) => after(lastDay(d)) + days * DAY

/** One family as the host or a helper sends it. Seats 0 is "however many come". */
export function cleanFamily(i, data) {
  if (!i || typeof i !== 'object') return null
  const name = noPhone(line(i.name, 60))
  if (!name) return null
  const seats = i.seats === undefined ? 0 : whole(i.seats, 0, MAX_SEATS)
  if (seats === null) return null
  const all = data.fns.map((f) => f.id),
    fns = Array.isArray(i.fns) ? all.filter((id) => i.fns.includes(id)) : all
  if (!fns.length) return null
  return { name, whole: i.whole !== false, seats, fns, lang: ['hi', 'en'].includes(i.lang) ? i.lang : '' }
}

export const invited = (data, fam) => data.fns.filter((f) => fam.fns.includes(f.id))
/** How many this family may bring without anybody having to say yes. */
export const room = (fam) => fam.seats || NOT_SAID
/** What a guest may answer: only their own functions, only sensible numbers. A function that is over keeps the answer it had. More people than seats is a question to the host, up to six. */
export function cleanReply(i, data, fam, refused, had, now) {
  if (!i || typeof i !== 'object' || !i.n || typeof i.n !== 'object') return null
  const top = fam.seats ? fam.seats + (refused ? 0 : SPARE) : NOT_SAID,
    n = {}
  let most = 0
  for (const f of invited(data, fam)) {
    if (f.off) continue
    if (f.date < today(now)) {
      if (had && had.n[f.id] !== undefined) n[f.id] = had.n[f.id]
      continue
    }
    const v = whole(i.n[f.id], 0, top)
    if (v === null) return null
    n[f.id] = v
    most = Math.max(most, v)
  }
  if (!Object.keys(n).length) return null
  const jain = whole(i.jain ?? 0, 0, most),
    meat = data.meat ? whole(i.meat ?? 0, 0, most) : 0
  if (jain === null || meat === null || jain + meat > most) return null
  return { n, jain, meat, note: noPhone(line(i.note, 200)) }
}
export const asksFor = (fam, r) => (fam.seats && r ? Math.max(0, Math.max(0, ...Object.values(r.n)) - fam.seats) : 0)

/** Heads and plates for each function. People a family asked for beyond its seats are not counted until the host says yes. */
export function count(data, fams) {
  return data.fns.map((f) => {
    const o = {
      id: f.id,
      invited: 0,
      yes: 0,
      families: 0,
      no: 0,
      wait: 0,
      waitSeats: 0,
      waitOpen: 0,
      ask: 0,
      veg: 0,
      jain: 0,
      meat: 0,
    }
    for (const m of fams) {
      if (!m.fns.includes(f.id)) continue
      o.invited++
      const v = m.reply?.n[f.id]
      if (v === undefined) {
        o.wait++
        if (m.seats) o.waitSeats += m.seats
        else o.waitOpen++
        continue
      }
      const come = Math.min(v, room(m))
      if (!come) {
        o.no++
        continue
      }
      o.families++
      o.yes += come
      o.ask += v - come
      const jain = Math.min(m.reply.jain, come),
        meat = Math.min(m.reply.meat ?? 0, come - jain)
      o.jain += jain
      o.meat += meat
      o.veg += come - jain - meat
    }
    return o
  })
}

const SLIP = ['date', 'time', 'place', 'addr']
/** The corrections after a change: what was there before, for the functions the host asked to be corrected. */
export function pasteSlips(old, next, slips, want, now) {
  const out = {}
  for (const f of next.fns) {
    const was = old.fns.find((x) => x.id === f.id),
      had = slips[f.id]
    if (!was) continue
    const same = SLIP.every((k) => was[k] === f[k]) && was.off === f.off
    if (same || !want.includes(f.id)) {
      if (had) out[f.id] = had
      continue
    }
    out[f.id] = {
      at: now,
      was: Object.fromEntries(SLIP.filter((k) => was[k] !== f[k] && (was[k] || f[k])).map((k) => [k, was[k]])),
      ...(was.off !== f.off ? { off: f.off } : {}),
    }
  }
  return out
}

const tidy = (o) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== false && v !== undefined && v !== null))
/** The Invite a world draws (see templates/kit.tsx), holding only the functions in `fns`. */
export function toInvite(data, fns, { lang = data.lang, photos = [], guest = null, slips = {} } = {}) {
  const say = { date: (v) => shortDay(v, lang), time: (v) => time(v, lang) }
  return tidy({
    kind: data.kind,
    lang,
    a: data.a,
    b: data.b,
    age: data.age,
    hosts: data.hosts,
    invocation: data.invocation,
    message: data.message,
    hashtag: data.hashtag,
    replyBy: data.replyBy,
    guest,
    story: data.story ?? [],
    photos,
    fns: fns
      .map((f) => {
        const s = slips[f.id],
          was = s && tidy(Object.fromEntries(Object.entries(s.was ?? {}).map(([k, v]) => [k, v && (say[k]?.(v) ?? v)])))
        return tidy({
          id: f.id,
          kind: f.kind,
          name: f.name,
          date: f.date,
          time: f.time,
          place: f.place,
          addr: f.addr,
          map: f.map,
          dress: f.dress,
          tone: f.tone,
          note: f.note,
          off: f.off,
          was: was && Object.keys(was).length ? was : null,
        })
      })
      .map((f) => ({ name: '', ...f })),
  })
}
/** Everything one family's link may show. The only door between a stored event and a guest: nothing leaves that is not written here. */
export function forFamily(data, slips, fam, reply, now, photos = []) {
  const fns = invited(data, fam),
    lang = fam.lang || data.lang,
    mine = Object.fromEntries(
      fns.filter((f) => slips[f.id] && !(fam.made > slips[f.id].at)).map((f) => [f.id, slips[f.id]]),
    )
  const over = fns.filter((f) => f.date < today(now)).map((f) => f.id)
  return {
    design: data.design,
    invite: toInvite(data, fns, {
      lang,
      photos,
      slips: mine,
      guest: fam.name ? { name: fam.name, whole: !!fam.whole, ...(fam.seats ? { seats: fam.seats } : {}) } : null,
    }),
    meat: data.meat,
    over,
    open: fns.some((f) => !f.off && !over.includes(f.id)),
    news: Object.entries(mine).map(([id, s]) => ({
      id,
      at: s.at,
      keys: Object.keys(s.was ?? {}),
      ...(s.off !== undefined ? { off: s.off } : {}),
    })),
    reply: reply
      ? {
          n: Object.fromEntries(Object.entries(reply.n).filter(([k]) => fns.some((f) => f.id === k))),
          jain: reply.jain,
          meat: reply.meat ?? 0,
          note: reply.note,
          asks: asksFor(fam, reply),
          no: !!reply.no,
        }
      : null,
  }
}
