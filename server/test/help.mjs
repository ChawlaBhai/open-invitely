/** A whole server in memory, and invented people to fill it with. */
import { createApp } from '../app.mjs'
import { csp } from '../csp.mjs'
import { memory, sqlite } from '../node.mjs'
import { pages } from '../page.mjs'
import { today } from '../../web/src/shared/when.mjs'
export const DAY = 864e5
const SHELL =
  '<!doctype html><html lang="en"><head><title>x</title><script>1</script></head><body><div id="root"></div></body></html>'
export const on = (n, t = Date.now()) => today(t + n * DAY)
export function house(more = {}) {
  const sql = sqlite(),
    files = memory(),
    logs = [],
    clock = { t: Date.now() }
  const app = createApp({
    sql,
    files,
    page: pages(async () => SHELL, csp),
    worlds: (id) => ['toy-train', 'noor'].includes(id),
    aDay: { photos: 1e4, faces: 1e4, starts: 1e4, stills: 10 },
    secret: 'a secret for the tests only, 32+ signs',
    now: () => clock.t,
    log: (s) => logs.push(s),
    ...more,
  })
  const base = 'http://invitely.test'
  const hit = async (method, path, { key, json, body, headers = {}, who = '1.2.3.4' } = {}) => {
    const init = {
      method,
      redirect: 'manual',
      headers: {
        ...(json !== undefined ? { 'content-type': 'application/json' } : {}),
        ...(key ? { authorization: 'Bearer ' + key } : {}),
        ...headers,
      },
      body: json !== undefined ? JSON.stringify(json) : body,
    }
    const r = await app.fetch(new Request(base + path, init), who),
      buf = Buffer.from(await r.arrayBuffer()),
      text = buf.toString('utf8')
    let j = null
    try {
      j = JSON.parse(text)
    } catch {
      /* a page or a picture */
    }
    const m = /<script type="application\/json" id="inv">(.*?)<\/script>/s.exec(text)
    return { status: r.status, headers: r.headers, text, buf, json: j, page: m && JSON.parse(m[1]) }
  }
  return { app, sql, files, logs, clock, hit }
}
export const newKey = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')
/** Made-up people. Everything one family must not see holds a word that appears nowhere else, so a leak is found by looking for the word. */
export const WED = () => ({
  design: 'toy-train',
  kind: 'wedding',
  lang: 'en',
  a: 'Aarav',
  b: 'Meera',
  hosts: 'Sunita and Rakesh Khanna',
  invocation: '॥ श्री गणेशाय नमः ॥',
  message: '',
  hashtag: '',
  story: [],
  ending: '',
  meat: false,
  replyBy: '',
  fns: [
    {
      id: 'haldi1',
      kind: 'haldi',
      name: '',
      date: on(40),
      time: '10:00',
      place: 'Haldighar Lawn',
      addr: 'Haldi Lane 7',
      map: 'https://maps.app.goo.gl/haldisecret',
      dress: 'Yellow haldidress',
      tone: 'yellow',
      note: 'haldinote',
    },
    {
      id: 'sange1',
      kind: 'sangeet',
      name: '',
      date: on(41),
      time: '19:00',
      place: 'Sangeetghar',
      addr: 'Sangeet Lane 8',
      map: '',
      dress: 'sangeetdress',
      tone: '',
      note: 'sangeetnote',
    },
    {
      id: 'shaad1',
      kind: 'wedding',
      name: '',
      date: on(42),
      time: '20:15',
      place: 'Rose Garden',
      addr: 'Ring Road, Jaipur',
      map: '',
      dress: '',
      tone: '',
      note: '',
    },
    {
      id: 'recep1',
      kind: 'reception',
      name: '',
      date: on(43),
      time: '',
      place: 'Hotel Receptionghar',
      addr: '',
      map: '',
      dress: '',
      tone: '',
      note: '',
    },
  ],
})
export const FAMS = [
  { name: 'Sharma ji', seats: 4, fns: ['shaad1', 'recep1'] },
  { name: 'Bunty Alagpariwar', seats: 6, fns: ['haldi1', 'sange1', 'shaad1', 'recep1'] },
  { name: 'Verma Doosre', whole: false, seats: 0, fns: ['shaad1'] },
]
/** What the Sharmas' link must never give away. */
export const NOT_THEIRS = [
  'Alagpariwar',
  'Bunty',
  'Verma',
  'Doosre',
  'haldi1',
  'sange1',
  'Haldighar',
  'Haldi',
  'haldi',
  'Sangeet',
  'sangeet',
  'helper',
  'Bua-ji',
  'rev"',
  'key_hash',
  'nudged',
]
export const pic = { 'content-type': 'image/jpeg' }
export const leaks = (s, words = NOT_THEIRS) => words.filter((w) => s.includes(w) || s.includes(encodeURIComponent(w)))
export async function sent(h, data = WED(), fams = FAMS) {
  const key = newKey(),
    a = await h.hit('PUT', '/api/event', { key, json: { data, start: true } })
  if (a.status !== 200) throw new Error('save ' + a.text)
  const b = await h.hit('POST', '/api/event/families', { key, json: { list: fams } })
  if (b.status !== 200) throw new Error('families ' + b.text)
  const by = (n) => b.json.families.find((f) => f.name === n)
  return { key, all: b.json, sharma: by('Sharma ji'), bunty: by('Bunty Alagpariwar'), verma: by('Verma Doosre') }
}
export function jpeg({ w = 8, h = 8, pad = 0 } = {}) {
  const seg = (m, d) => Buffer.concat([Buffer.from([0xff, m, (d.length + 2) >> 8, (d.length + 2) & 255]), d])
  return Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    seg(0xe1, Buffer.from('Exif\0\0GPSLatitude 26.4499 SM-S901E')),
    seg(0xfe, Buffer.from('comment')),
    seg(0xdb, Buffer.alloc(65, 1)),
    seg(0xc0, Buffer.from([8, h >> 8, h & 255, w >> 8, w & 255, 1, 1, 0x11, 0])),
    seg(0xc4, Buffer.concat([Buffer.from([0]), Buffer.from([1, ...Array(15).fill(0)]), Buffer.from([0])])),
    seg(0xda, Buffer.from([1, 1, 0, 0, 63, 0])),
    Buffer.from([0x3f, 0xff, 0x00, 0x12]),
    Buffer.alloc(pad, 7),
    Buffer.from([0xff, 0xd9]),
    Buffer.from('trailing'),
  ])
}
