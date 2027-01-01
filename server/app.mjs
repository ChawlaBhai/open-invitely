import {
  asksFor,
  cleanEvent,
  cleanFamily,
  cleanReply,
  endingOf,
  forFamily,
  keepUntil,
  line,
  noPhone,
  pasteSlips,
  toInvite,
} from '../web/src/shared/fields.mjs'
import { A_DAY, FACE, KEEP_DAYS, LIMITS, PHOTO, STILL_DAYS, STILL_MAX, STORAGE_CAP } from '../web/src/shared/config.mjs'
import { calendar } from '../web/src/shared/ics.mjs'
import { DAY, today } from '../web/src/shared/when.mjs'
import { bare } from './jpeg.mjs'

/**
 * The whole API. It knows nothing about where it runs: the database (`sql`: get, all, run, batch), the files (`files`: get, put, del, list),
 * the browser that makes pictures (`shots`), the clock, the limiter, the pages and the log are handed in. node.mjs holds the ones for this computer;
 * give it others and the same file runs on another host.
 *
 * Nobody has an account. A host holds a secret key, made in their own browser. A family holds a link. The database keeps only hashes of both.
 * Log lines are fixed words. Never a name, a link, a key or an address.
 */
const KEY = /^[A-Za-z0-9_-]{43}$/,
  TOKEN = /^[A-Za-z0-9_-]{22}$/,
  OPEN = /^(?:[a-z0-9-]{1,40}-)?([a-z2-7]{12})$/,
  ID = /^[a-z2-7]{16}$/
/** Invitations, replies and keys are never for a search engine. */
const NOINDEX = 'noindex, nofollow, noarchive, nosnippet, noimageindex'
const safe = {
  'cache-control': 'private, no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'x-robots-tag': NOINDEX,
  'cross-origin-resource-policy': 'same-origin',
  'x-frame-options': 'DENY',
}
const json = (status, body, more) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...safe, 'content-type': 'application/json; charset=utf-8', ...more },
  })
class Say extends Error {
  constructor(status, code, fn) {
    super(code)
    this.status = status
    this.code = code
    this.fn = fn
  }
}
const gone = () => new Say(404, 'gone') // unknown, taken back, stopped, expired, deleted, not yours: one answer for all of them

const b64 = (b) =>
  btoa(String.fromCharCode(...new Uint8Array(b)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
const enc = new TextEncoder(),
  dec = new TextDecoder(),
  A32 = 'abcdefghijklmnopqrstuvwxyz234567'
const small = (bytes, n) => [...new Uint8Array(bytes).slice(0, n)].map((x) => A32[x & 31]).join('')
const sha = (s) => crypto.subtle.digest('SHA-256', enc.encode(s)),
  hash = async (s) => b64(await sha(s))
const newId = () => small(crypto.getRandomValues(new Uint8Array(16)), 16)
const same = (a, b) => {
  if (!a || !b || a.length !== b.length) return false
  let x = 0
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return !x
}
const TYPE = { photo: 'image/jpeg', face: 'image/jpeg', story: 'image/jpeg', pdf: 'application/pdf' }

export function createApp({
  sql,
  files,
  secret,
  page,
  shots = null,
  worlds = () => true,
  limits = LIMITS,
  now = Date.now,
  limit = () => true,
  log = () => {},
  cap = STORAGE_CAP,
  aDay = A_DAY,
}) {
  if (!secret || secret.length < 32) throw new Error('LINK_SECRET is missing or shorter than 32 signs')
  // The random part of a link is worked out from its id and the secret, so the database holds no link that opens, and the host can copy it again.
  let mac
  const raw = async (s) => {
    mac ??= await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    return crypto.subtle.sign('HMAC', mac, enc.encode(s))
  }
  const signed = async (s, bytes) => b64((await raw(s)).slice(0, bytes))
  const tokenOf = (id) => signed('family/' + id, 16),
    helperKey = (id) => signed('helper/' + id, 32),
    openOf = async (id, n) => small(await raw(`open/${id}/${n}`), 12)
  /** A door to one thing that shuts by itself: `what.until.signature`. */
  const pass = async (what, until) => {
    const s = `${what}.${Math.floor(until / 1000).toString(36)}`
    return `${s}.${await signed('pass/' + s, 16)}`
  }
  async function passed(s) {
    const m = /^(.+)\.([0-9a-z]{1,9})\.([A-Za-z0-9_-]{22})$/.exec(s)
    if (!m || !same(await signed(`pass/${m[1]}.${m[2]}`, 16), m[3]) || parseInt(m[2], 36) * 1000 < now()) throw gone()
    return m[1]
  }

  /** The body, never more than `max` bytes of it in memory. */
  async function body(req, max) {
    if (+(req.headers.get('content-length') ?? 0) > max) throw new Say(413, 'big')
    if (!req.body) return new Uint8Array(0)
    const r = req.body.getReader(),
      parts = []
    let n = 0
    for (;;) {
      const { done, value } = await r.read()
      if (done) break
      n += value.length
      if (n > max) {
        await r.cancel().catch(() => {})
        throw new Say(413, 'big')
      }
      parts.push(value)
    }
    const out = new Uint8Array(n)
    let o = 0
    for (const p of parts) {
      out.set(p, o)
      o += p.length
    }
    return out
  }
  async function asked(req, max = 40_000) {
    if (!/^application\/json\b/.test(req.headers.get('content-type') ?? '')) throw new Say(415, 'shape')
    let o
    try {
      o = JSON.parse(dec.decode(await body(req, max)))
    } catch (e) {
      if (e instanceof Say) throw e
      throw new Say(400, 'shape')
    }
    if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Say(400, 'shape')
    return o
  }
  async function image(req, max, box) {
    if (!/^image\/jpeg$/.test(req.headers.get('content-type') ?? '')) throw new Say(415, 'picture')
    const b = bare(await body(req, max), { max, side: box })
    if (!b) throw new Say(400, 'picture')
    return b
  }
  /** So many a day. Counted under a keyed hash that is different every day and thrown away the next, so no address is kept. */
  const dayId = (what, who) => signed(`day/${today(now())}/${what}/${who}`, 12)
  async function daily(what, who, most, code) {
    if (
      !(await sql.run(
        'INSERT INTO daily (day, who, n) VALUES (?, ?, 1) ON CONFLICT (day, who) DO UPDATE SET n = n + 1 WHERE n < ?',
        today(now()),
        await dayId(what, who),
        most,
      ))
    )
      throw new Say(429, code)
  }

  // ---- files, and the one number that keeps all of them together under the cap
  async function store(event, kind, buf, { id = newId(), until = null, most = 0 } = {}) {
    if (!(await sql.run("UPDATE store SET n = n + ? WHERE k = 'bytes' AND n + ? <= ?", buf.length, buf.length, cap))) {
      log('storage full')
      throw new Say(507, 'full')
    }
    const back = () => sql.run("UPDATE store SET n = MAX(0, n - ?) WHERE k = 'bytes'", buf.length)
    const ok = await sql.run(
      'INSERT OR IGNORE INTO files (id, event, kind, bytes, pos, made, until) SELECT ?, ?, ?, ?, (SELECT COALESCE(MAX(pos), 0) + 1 FROM files WHERE event = ? AND kind = ?), ?, ? WHERE ? = 0 OR (SELECT COUNT(*) FROM files WHERE event = ? AND kind = ?) < ?',
      id,
      event,
      kind,
      buf.length,
      event,
      kind,
      now(),
      until,
      most,
      event,
      kind,
      most,
    )
    if (!ok) {
      await back()
      if (most) throw new Say(409, 'photos')
      return id
    }
    try {
      await files.put(id, buf)
    } catch (e) {
      await sql.run('DELETE FROM files WHERE id = ?', id)
      await back()
      throw e
    }
    return id
  }
  async function drop(ids) {
    for (const id of ids) {
      try {
        await files.del(id)
      } catch {
        await sql.run('INSERT OR IGNORE INTO trash (file) VALUES (?)', id)
        log('file delete put off')
      }
      await sql.batch([
        ["UPDATE store SET n = MAX(0, n - COALESCE((SELECT bytes FROM files WHERE id = ?), 0)) WHERE k = 'bytes'", id],
        ['DELETE FROM files WHERE id = ?', id],
      ])
    }
  }
  const filesOf = (event, kind) =>
    sql.all('SELECT * FROM files WHERE event = ? AND kind = ? ORDER BY pos, made, id', event, kind)
  const week = () => (Math.floor(now() / (7 * DAY)) + 2) * 7 * DAY // the same address for a week, so that the phone need not fetch a picture twice
  const show = async (id, until = week()) => '/p/' + (await pass(id, until))
  async function file(id, until, extra = {}) {
    const f = ID.test(id) && (await sql.get('SELECT * FROM files WHERE id = ?', id)),
      b = f && (await files.get(id))
    if (!b) throw gone()
    return new Response(b, {
      headers: {
        ...safe,
        'content-type': TYPE[f.kind],
        'cache-control': `private, max-age=${Math.max(0, Math.floor((until - now()) / 1000))}, immutable`,
        'content-security-policy': "default-src 'none'",
        ...extra,
      },
    })
  }

  const keyIn = (req) => {
    const k = /^Bearer (.+)$/.exec(req.headers.get('authorization') ?? '')?.[1] ?? ''
    if (!KEY.test(k)) throw gone()
    return k
  }
  /** Who holds this key: the host of an event, or a helper of one. */
  async function holder(req) {
    const h = await hash(keyIn(req))
    let ev = await sql.get('SELECT * FROM events WHERE key_hash = ? AND keep_until > ?', h, now()),
      helper = null
    if (!ev) {
      helper = await sql.get('SELECT * FROM helpers WHERE key_hash = ?', h)
      ev = helper && (await sql.get('SELECT * FROM events WHERE id = ? AND keep_until > ?', helper.event, now()))
      if (!ev) throw gone()
    }
    return { ev, helper, data: JSON.parse(ev.data) }
  }
  async function host(req) {
    const w = await holder(req)
    if (w.helper) throw gone()
    return w
  }
  /** A family by its id, if it belongs to this event and, for a helper, was added by that helper. */
  async function familyOf(w, id) {
    const f = ID.test(id) && (await sql.get('SELECT * FROM families WHERE id = ? AND event = ?', id, w.ev.id))
    if (!f || (w.helper && f.helper !== w.helper.id)) throw gone()
    return row(f)
  }
  const row = (f) => ({ ...f, fns: JSON.parse(f.fns), whole: !!f.whole })

  async function view(w) {
    const ev = await sql.get('SELECT * FROM events WHERE id = ?', w.ev.id),
      { helper } = w,
      data = JSON.parse(ev.data),
      open = JSON.parse(ev.open)
    const [fams, replies, helpers, photos, face] = await Promise.all([
      helper
        ? sql.all('SELECT * FROM families WHERE event = ? AND helper = ? ORDER BY made, id', ev.id, helper.id)
        : sql.all('SELECT * FROM families WHERE event = ? ORDER BY made, id', ev.id),
      sql.all(
        'SELECT replies.* FROM replies JOIN families ON families.id = replies.family WHERE families.event = ?',
        ev.id,
      ),
      helper ? [] : sql.all('SELECT * FROM helpers WHERE event = ? ORDER BY made, id', ev.id),
      helper ? [] : filesOf(ev.id, 'photo'),
      helper ? [] : filesOf(ev.id, 'face'),
    ])
    const said = new Map(replies.map((x) => [x.family, x]))
    const families = await Promise.all(
      fams.map(row).map(async (f) => {
        const a = said.get(f.id),
          reply = a ? JSON.parse(a.data) : null
        return {
          id: f.id,
          token: await tokenOf(f.id),
          name: f.name,
          whole: f.whole,
          seats: f.seats,
          fns: f.fns,
          lang: f.lang,
          sent: f.sent,
          nudged: f.nudged,
          told: f.told,
          made: f.made,
          walkin: !!f.walkin,
          ...(helper ? {} : { helper: f.helper }),
          reply: reply ? { ...reply, at: a.at, asks: reply.no ? 0 : asksFor(f, reply) } : null,
        }
      }),
    )
    const all = {
      role: helper ? 'helper' : 'host',
      data,
      ending: endingOf(data),
      slips: JSON.parse(ev.slips),
      rev: ev.rev,
      families,
      keepUntil: ev.keep_until,
    }
    if (helper) return { ...all, me: helper.name }
    return {
      ...all,
      id: ev.id,
      photos: await Promise.all(photos.map(async (p) => ({ id: p.id, url: await show(p.id) }))),
      face: face.length > 0,
      open: {
        on: open.on,
        fns: open.fns.filter((id) => data.fns.some((f) => f.id === id)),
        link: open.n ? `${endingOf(data) || 'invite'}-${await openOf(ev.id, open.n)}` : '',
      },
      limits,
      stills: !!shots,
      helpers: await Promise.all(helpers.map(async (h) => ({ id: h.id, name: h.name, key: await helperKey(h.id) }))),
    }
  }
  async function wipe(id) {
    await drop((await sql.all('SELECT id FROM files WHERE event = ?', id)).map((f) => f.id))
    await sql.batch([
      ['DELETE FROM replies WHERE family IN (SELECT id FROM families WHERE event = ?)', id],
      ['DELETE FROM families WHERE event = ?', id],
      ['DELETE FROM helpers WHERE event = ?', id],
      ['DELETE FROM events WHERE id = ?', id],
    ])
  }

  // ---- a guest, who holds nothing but the link: a family's own, or the open one
  async function visit(link) {
    let f = TOKEN.test(link) ? await sql.get('SELECT * FROM families WHERE hash = ?', await hash(link)) : null,
      ev = f && (await sql.get('SELECT * FROM events WHERE id = ? AND keep_until > ?', f.event, now())),
      anyone = false
    if (!f) {
      const m = OPEN.exec(link)
      ev = m && (await sql.get('SELECT * FROM events WHERE open_hash = ? AND keep_until > ?', await hash(m[1]), now()))
      anyone = true
    }
    if (!ev) throw gone()
    const data = JSON.parse(ev.data)
    if (anyone) {
      const fns = JSON.parse(ev.open).fns.filter((id) => data.fns.some((x) => x.id === id))
      if (!fns.length) throw gone()
      f = { id: null, name: '', whole: false, seats: 0, fns, lang: '', made: 0 }
    } else f = row(f)
    const r = f.id && (await sql.get('SELECT data FROM replies WHERE family = ?', f.id))
    return {
      ev,
      fam: f,
      data,
      anyone,
      slips: JSON.parse(ev.slips),
      reply: r ? JSON.parse(r.data) : null,
    }
  }
  const see = async (v, link) => ({
    ...forFamily(
      v.data,
      v.slips,
      v.fam,
      v.reply,
      now(),
      link ? (await filesOf(v.ev.id, 'photo')).map((p) => `/i/${link}/${p.id}.jpg`) : [],
    ),
    ...(v.anyone ? { anyone: true } : {}),
  })
  const html = async (status, s) =>
    new Response(s, {
      status,
      headers: { ...safe, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': await page.csp() },
    })

  const routes = [
    [
      'GET',
      /^\/i\/([^/]+)\/face\.jpg$/,
      'look',
      300,
      async (req, [link]) => {
        const v = await visit(link),
          f = await sql.get("SELECT id FROM files WHERE event = ? AND kind = 'face'", v.ev.id)
        if (!f) throw gone()
        return file(f.id, now() + 36e5)
      },
    ],
    [
      'GET',
      /^\/i\/([^/]+)\/([a-z2-7]{16})\.jpg$/,
      'look',
      600,
      async (req, [link, id]) => {
        const v = await visit(link),
          f = await sql.get("SELECT id FROM files WHERE id = ? AND event = ? AND kind = 'photo'", id, v.ev.id)
        if (!f) throw gone()
        return file(f.id, now() + 365 * DAY)
      },
    ],
    [
      'GET',
      /^\/i\/([^/]+)\/([a-z0-9]{6})\.ics$/,
      'look',
      120,
      async (req, [link, id]) => {
        const v = await visit(link),
          f = v.data.fns.find((x) => x.id === id && v.fam.fns.includes(id) && !x.off)
        if (!f) throw gone()
        return new Response(calendar(v.data, f, v.fam.lang || v.data.lang), {
          headers: {
            ...safe,
            'content-type': 'text/calendar; charset=utf-8',
            'content-disposition': 'inline; filename="invitely.ics"',
          },
        })
      },
    ],
    [
      'GET',
      /^\/i\/(?:[a-z0-9-]{1,40}\/)?([^/]+)$/,
      'open',
      300,
      async (req, [link]) => {
        const u = new URL(req.url),
          want = ['hi', 'en'].includes(u.searchParams.get('l')) ? u.searchParams.get('l') : ''
        try {
          const v = await visit(link)
          if (want) v.fam.lang = want
          const s = await see(v, link),
            face = await sql.get("SELECT id FROM files WHERE event = ? AND kind = 'face'", v.ev.id)
          return html(
            200,
            await page.guest(s, {
              link,
              face: `${u.origin}${face ? `/i/${link}/face.jpg` : `/previews/${v.data.design}-og.jpg`}`,
            }),
          )
        } catch (e) {
          if (!(e instanceof Say)) throw e
          return html(404, await page.gone())
        }
      },
    ],
    ['GET', /^\/api\/i\/([^/]+)$/, 'look', 120, async (req, [link]) => json(200, await see(await visit(link), link))],
    [
      'POST',
      /^\/api\/i\/([^/]+)\/reply$/,
      'reply',
      60,
      async (req, [link]) => {
        const o = await asked(req, 2000),
          v = await visit(link)
        if (!(await see(v)).open) throw new Say(409, 'closed')
        const had = v.reply,
          r = cleanReply(o, v.data, v.fam, !!had?.no, had, now())
        if (!r) throw new Say(400, 'shape')
        if (had?.no) r.no = true
        let token = null,
          fam = v.fam
        if (v.anyone) {
          // whoever answers on the open link becomes a line in the host's list, with a private link of their own
          const name = noPhone(line(o.name, 60))
          if (!name) throw new Say(400, 'name')
          const id = newId()
          token = await tokenOf(id)
          if (
            !(await sql.run(
              'INSERT INTO families (id, event, hash, walkin, name, whole, seats, fns, lang, sent, made) SELECT ?, ?, ?, 1, ?, 0, 0, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM families WHERE event = ? AND walkin = 1) < ?',
              id,
              v.ev.id,
              await hash(token),
              name,
              JSON.stringify(v.fam.fns),
              ['hi', 'en'].includes(o.lang) ? o.lang : '',
              now(),
              now(),
              v.ev.id,
              limits.open,
            ))
          )
            throw new Say(409, 'crowd')
          fam = { ...v.fam, id, name }
        }
        await sql.batch([
          [
            'INSERT INTO replies (family, data, at) VALUES (?, ?, ?) ON CONFLICT (family) DO UPDATE SET data = excluded.data, at = excluded.at',
            fam.id,
            JSON.stringify(r),
            now(),
          ],
        ])
        log('reply')
        return json(200, { reply: (await see({ ...v, fam, reply: r })).reply, ...(token ? { token } : {}) })
      },
    ],

    // ---- files behind a door that shuts by itself, and the page a picture is taken of
    [
      'GET',
      /^\/p\/([^/]+)$/,
      'look',
      600,
      async (req, [s]) => {
        const id = await passed(s),
          until = parseInt(s.split('.').at(-2), 36) * 1000,
          f = ID.test(id) && (await sql.get('SELECT kind FROM files WHERE id = ?', id))
        if (!f) throw gone()
        return file(
          id,
          until,
          f.kind === 'pdf' || f.kind === 'story'
            ? {
                'content-disposition': `${new URL(req.url).searchParams.has('save') ? 'attachment' : 'inline'}; filename="invitely-${f.kind === 'pdf' ? 'invitation.pdf' : 'story.jpg'}"`,
              }
            : {},
        )
      },
    ],
    [
      'GET',
      /^\/still\/([^/]+)$/,
      'look',
      120,
      async (req, [s]) => {
        const what = await passed(s)
        let o
        try {
          o = JSON.parse(
            dec.decode(Uint8Array.from(atob(what.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))),
          )
        } catch {
          throw gone()
        }
        const ev = await sql.get('SELECT * FROM events WHERE id = ? AND keep_until > ?', o.e, now())
        if (!ev) throw gone()
        const data = JSON.parse(ev.data),
          fns = data.fns.filter((f) => o.f.includes(f.id) && !f.off)
        if (!fns.length) throw gone()
        return html(
          200,
          await page.still({
            design: data.design,
            invite: toInvite(data, fns, {
              lang: o.l,
              photos: await Promise.all((await filesOf(ev.id, 'photo')).map((p) => show(p.id))),
            }),
            as: o.k,
          }),
        )
      },
    ],

    // ---- the host, who holds the secret key
    [
      'PUT',
      /^\/api\/event$/,
      'save',
      60,
      async (req, _, who) => {
        const key = keyIn(req),
          o = await asked(req),
          h = await hash(key)
        const ev = await sql.get('SELECT * FROM events WHERE key_hash = ? AND keep_until > ?', h, now()),
          old = ev ? JSON.parse(ev.data) : null
        if (!ev && o.start !== true) throw gone() // a helper's key, or an event deleted from another phone: an old phone must not bring it back
        const { data, wrong, fn } = cleanEvent(o.data, now(), old, worlds)
        if (wrong) throw new Say(400, wrong, fn)
        if (!ev) {
          if (await sql.get('SELECT id FROM helpers WHERE key_hash = ?', h)) throw gone()
          if (!(await limit('start', who, 10))) throw new Say(429, 'slow')
          await daily('start', who, aDay.starts, 'today')
          await sql.run(
            'INSERT INTO events (id, key_hash, data, made, keep_until) VALUES (?, ?, ?, ?, ?)',
            newId(),
            h,
            JSON.stringify(data),
            now(),
            keepUntil(data, KEEP_DAYS),
          )
          log('new')
          return json(200, await view(await host(req)))
        }
        if (o.start !== true && o.rev !== ev.rev) throw new Say(409, 'older')
        const slips = pasteSlips(old, data, JSON.parse(ev.slips), Array.isArray(o.slip) ? o.slip : [], now())
        if (
          !(await sql.run(
            'UPDATE events SET data = ?, slips = ?, rev = rev + 1, keep_until = ? WHERE id = ? AND rev = ?',
            JSON.stringify(data),
            JSON.stringify(slips),
            keepUntil(data, KEEP_DAYS),
            ev.id,
            ev.rev,
          ))
        )
          throw new Say(409, 'older')
        // functions that are gone leave the families' lists too
        const ids = data.fns.map((f) => f.id),
          lost = old.fns.some((f) => !ids.includes(f.id))
        if (lost) {
          const list = (await sql.all('SELECT id, fns FROM families WHERE event = ?', ev.id))
            .map((f) => [f.id, JSON.parse(f.fns)])
            .filter(([, a]) => a.some((x) => !ids.includes(x)))
          for (let i = 0; i < list.length; i += 50)
            await sql.batch(
              list
                .slice(i, i + 50)
                .map(([id, a]) => [
                  'UPDATE families SET fns = ? WHERE id = ?',
                  JSON.stringify(a.filter((x) => ids.includes(x))),
                  id,
                ]),
            )
        }
        if (['design', 'kind', 'a', 'b', 'lang'].some((k) => old[k] !== data[k]))
          await drop((await filesOf(ev.id, 'face')).map((f) => f.id)) // it shows what is no longer so
        log('saved')
        return json(200, await view(await host(req)))
      },
    ],
    ['GET', /^\/api\/event$/, 'mine', 120, async (req) => json(200, await view(await holder(req)))],
    [
      'DELETE',
      /^\/api\/event$/,
      'delete',
      20,
      async (req) => {
        const { ev } = await host(req)
        await wipe(ev.id)
        log('deleted')
        return json(200, { ok: true })
      },
    ],

    // ---- photos, and the picture WhatsApp shows
    [
      'POST',
      /^\/api\/event\/photo$/,
      'photo',
      60,
      async (req, _, who) => {
        const w = await host(req),
          b = await image(req, PHOTO.server, PHOTO.side)
        if ((await filesOf(w.ev.id, 'photo')).length >= PHOTO.most) throw new Say(409, 'photos')
        await daily('photo', who, aDay.photos, 'today')
        const id = await store(w.ev.id, 'photo', b, { most: PHOTO.most })
        log('photo')
        return json(200, { id, url: await show(id) })
      },
    ],
    [
      'PUT',
      /^\/api\/event\/photos$/,
      'photo',
      60,
      async (req) => {
        const w = await host(req),
          o = await asked(req, 2000),
          have = (await filesOf(w.ev.id, 'photo')).map((f) => f.id)
        if (!Array.isArray(o.order)) throw new Say(400, 'shape')
        const keep = [...new Set(o.order)].filter((id) => have.includes(id))
        await drop(have.filter((id) => !keep.includes(id)))
        if (keep.length) await sql.batch(keep.map((id, i) => ['UPDATE files SET pos = ? WHERE id = ?', i, id]))
        return json(200, await view(w))
      },
    ],
    [
      'PUT',
      /^\/api\/event\/face$/,
      'photo',
      60,
      async (req, _, who) => {
        const w = await host(req),
          b = await image(req, FACE.server, FACE.w)
        await daily('face', who, aDay.faces, 'today')
        await drop((await filesOf(w.ev.id, 'face')).map((f) => f.id))
        await store(w.ev.id, 'face', b, { most: 1 })
        return json(200, { ok: true })
      },
    ],
    /** The story image and the PDF. Made once for the same content, kept for a week. */
    [
      'POST',
      /^\/api\/event\/still$/,
      'still',
      12,
      async (req) => {
        const w = await host(req),
          o = await asked(req, 2000),
          kind = ['story', 'pdf'].includes(o.as) ? o.as : null,
          fns = w.data.fns.filter((f) => !f.off && Array.isArray(o.fns) && o.fns.includes(f.id)).map((f) => f.id)
        if (!kind || !fns.length) throw new Say(400, 'shape')
        if (!shots) throw new Say(503, 'browser')
        const lang = ['hi', 'en'].includes(o.lang) ? o.lang : w.data.lang,
          photos = (await filesOf(w.ev.id, 'photo')).map((f) => f.id),
          id = small(await sha(JSON.stringify([5, w.ev.id, kind, lang, fns, photos, w.data])), 16)
        const f = await sql.get('SELECT until FROM files WHERE id = ?', id),
          give = async () => json(200, { url: await show(id, now() + 6e5) })
        if (f && f.until > now()) return give()
        if (f) await drop([id])
        await daily('still', w.ev.id, aDay.stills, 'stills')
        const door = await pass(b64(enc.encode(JSON.stringify({ e: w.ev.id, k: kind, l: lang, f: fns }))), now() + 18e4)
        let b
        try {
          b = await shots({ url: `${new URL(req.url).origin}/still/${door}`, as: kind })
        } catch (e) {
          log(
            e?.name === 'Busy'
              ? 'browser time used up'
              : 'picture failed: ' +
                  String(e?.message)
                    .split('\n')[0]
                    .replace(/https?:\S+/g, 'page')
                    .slice(0, 120),
          )
          throw new Say(503, e?.name === 'Busy' ? 'browser' : 'again')
        }
        if (b.length > STILL_MAX) throw new Say(507, 'heavy')
        await store(w.ev.id, kind, b, { id, until: now() + STILL_DAYS * DAY })
        log('picture')
        return give()
      },
    ],

    // ---- the open link for groups
    [
      'PUT',
      /^\/api\/event\/open$/,
      'open-link',
      30,
      async (req) => {
        const w = await host(req),
          o = await asked(req, 2000),
          old = JSON.parse(w.ev.open),
          fns = w.data.fns.map((f) => f.id).filter((id) => (Array.isArray(o.fns) ? o.fns : old.fns).includes(id)),
          on = typeof o.on === 'boolean' ? o.on : old.on
        if (on && !fns.length) throw new Say(400, 'fns')
        const n = on && (!old.n || o.fresh === true || !old.on) ? old.n + 1 : old.n // started again after a stop, it is a new link: the old one stays dead
        await sql.batch([
          [
            'UPDATE events SET open = ?, open_hash = ? WHERE id = ?',
            JSON.stringify({ n, on, fns }),
            on ? await hash(await openOf(w.ev.id, n)) : null,
            w.ev.id,
          ],
        ])
        log('open link')
        return json(200, await view(w))
      },
    ],

    // ---- families: the host's, and a helper's own
    [
      'POST',
      /^\/api\/event\/families$/,
      'families',
      60,
      async (req) => {
        const w = await holder(req),
          o = await asked(req)
        if (!Array.isArray(o.list) || !o.list.length || o.list.length > 50) throw new Say(400, 'shape')
        const list = o.list.map((i) => cleanFamily(i, w.data))
        if (list.some((x) => !x)) throw new Say(400, 'family')
        const { n } = await sql.get('SELECT COUNT(*) AS n FROM families WHERE event = ? AND walkin = 0', w.ev.id)
        if (n + list.length > limits.families) throw new Say(409, 'families')
        const made = []
        const rows = await Promise.all(
          list.map(async (f, i) => {
            const id = newId()
            made.push(id)
            return [
              'INSERT INTO families (id, event, hash, helper, name, whole, seats, fns, lang, made) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
              id,
              w.ev.id,
              await hash(await tokenOf(id)),
              w.helper?.id ?? null,
              f.name,
              f.whole ? 1 : 0,
              f.seats,
              JSON.stringify(f.fns),
              f.lang,
              now() + i,
            ]
          }),
        )
        await sql.batch(rows)
        log('families')
        return json(200, { made, ...(await view(w)) })
      },
    ],
    [
      'POST',
      /^\/api\/event\/family\/([^/]+)$/,
      'family',
      240,
      async (req, [id]) => {
        const w = await holder(req),
          o = await asked(req, 2000),
          f = await familyOf(w, id)
        if (o.remove === true)
          await sql.batch([
            ['DELETE FROM replies WHERE family = ?', f.id],
            ['DELETE FROM families WHERE id = ?', f.id],
          ])
        else if (['sent', 'nudged', 'told'].includes(o.mark))
          await sql.batch([[`UPDATE families SET ${o.mark} = ? WHERE id = ?`, o.undo === true ? null : now(), f.id]])
        else if (typeof o.extra === 'boolean') {
          const r = await sql.get('SELECT data, at FROM replies WHERE family = ?', f.id),
            reply = r && JSON.parse(r.data),
            x = asksFor(f, reply)
          if (!x) throw new Say(409, 'nothing')
          if (o.extra) {
            delete reply.no
            await sql.batch([
              ['UPDATE families SET seats = seats + ? WHERE id = ?', x, f.id],
              ['UPDATE replies SET data = ? WHERE family = ?', JSON.stringify(reply), f.id],
            ])
          } else {
            for (const k of Object.keys(reply.n)) reply.n[k] = Math.min(reply.n[k], f.seats)
            const top = Math.max(...Object.values(reply.n))
            reply.jain = Math.min(reply.jain, top)
            reply.meat = Math.min(reply.meat, top - reply.jain)
            reply.no = true
            await sql.batch([['UPDATE replies SET data = ? WHERE family = ?', JSON.stringify(reply), f.id]])
          }
        } else {
          const c = cleanFamily(
            { name: f.name, whole: f.whole, seats: f.seats, fns: f.fns, lang: f.lang, ...o },
            w.data,
          )
          if (!c) throw new Say(400, 'family')
          await sql.batch([
            [
              'UPDATE families SET name = ?, whole = ?, seats = ?, fns = ?, lang = ? WHERE id = ?',
              c.name,
              c.whole ? 1 : 0,
              c.seats,
              JSON.stringify(c.fns),
              c.lang,
              f.id,
            ],
          ])
        }
        return json(200, await view(w))
      },
    ],

    [
      'POST',
      /^\/api\/event\/helper$/,
      'helper',
      20,
      async (req) => {
        const w = await host(req),
          o = await asked(req, 500),
          name = noPhone(line(o.name, 40))
        if (!name) throw new Say(400, 'name')
        if ((await sql.get('SELECT COUNT(*) AS n FROM helpers WHERE event = ?', w.ev.id)).n >= limits.helpers)
          throw new Say(409, 'helpers')
        const id = newId()
        await sql.batch([
          [
            'INSERT INTO helpers (id, event, key_hash, name, made) VALUES (?, ?, ?, ?, ?)',
            id,
            w.ev.id,
            await hash(await helperKey(id)),
            name,
            now(),
          ],
        ])
        log('helper')
        return json(200, await view(w))
      },
    ],
    [
      'DELETE',
      /^\/api\/event\/helper\/([^/]+)$/,
      'helper',
      20,
      async (req, [id]) => {
        const w = await host(req)
        if (!ID.test(id) || !(await sql.get('SELECT id FROM helpers WHERE id = ? AND event = ?', id, w.ev.id)))
          throw gone()
        await sql.batch([
          ['UPDATE families SET helper = NULL WHERE helper = ?', id],
          ['DELETE FROM helpers WHERE id = ?', id],
        ])
        return json(200, await view(w))
      },
    ],

    // for a watcher outside: yes when the server runs and the database answers, and not a word more
    [
      'GET',
      /^\/api\/health$/,
      'health',
      60,
      async () => {
        await sql.get("SELECT n FROM store WHERE k = 'bytes'")
        return json(200, { ok: true })
      },
    ],
  ]

  async function answer(req, who) {
    const { pathname, origin } = new URL(req.url)
    try {
      if (pathname.startsWith('/api/')) {
        const from = req.headers.get('origin'),
          site = req.headers.get('sec-fetch-site')
        if ((from && from !== origin) || (site && !['same-origin', 'none'].includes(site))) throw gone()
      } // no other website may talk to us through a visitor's phone
      const method = req.method === 'HEAD' ? 'GET' : req.method
      for (const [m, path, name, most, run] of routes) {
        const p = method === m && path.exec(pathname)
        if (!p) continue
        if (!(await limit(name, who, most))) throw new Say(429, 'slow')
        return await run(req, p.slice(1), who)
      }
      throw gone()
    } catch (e) {
      if (e instanceof Say) {
        return json(e.status, { error: e.code, ...(e.fn ? { fn: e.fn } : {}) })
      }
      const kind = /^[A-Za-z]{1,40}$/.test(e?.name) ? e.name : 'Error'
      log(`broke: ${kind}`)
      return json(502, { error: 'again' })
    }
  }
  return {
    /** Everything under /api/, /i/, /p/ and /still/. Whatever it is and whoever writes the next route: nothing from here is ever for a search engine. */
    async fetch(req, who = '-') {
      const r = await answer(req, who)
      r.headers.set('x-robots-tag', NOINDEX)
      return r
    },
    /** Once a day: what has run out is deleted for good, files nobody owns too, and the storage counter is worked out afresh. */
    sweep,
  }
  async function sweep() {
    for (const b of await sql.all('SELECT id FROM events WHERE keep_until <= ? LIMIT 200', now())) await wipe(b.id)
    await drop(
      (
        await sql.all('SELECT id FROM files WHERE until <= ? OR event NOT IN (SELECT id FROM events) LIMIT 300', now())
      ).map((f) => f.id),
    )
    for (const { file: f } of await sql.all('SELECT file FROM trash LIMIT 200'))
      try {
        await files.del(f)
        await sql.run('DELETE FROM trash WHERE file = ?', f)
      } catch {
        /* tomorrow */
      }
    const ids = await files.list()
    for (let k = 0; k < ids.length; k += 90) {
      const part = ids.slice(k, k + 90),
        known = new Set(
          (await sql.all(`SELECT id FROM files WHERE id IN (${part.map(() => '?').join(',')})`, ...part)).map(
            (f) => f.id,
          ),
        )
      for (const id of part) if (!known.has(id)) await files.del(id).catch(() => {})
    }
    await sql.batch([
      ["UPDATE store SET n = (SELECT COALESCE(SUM(bytes), 0) FROM files) WHERE k = 'bytes'"],
      ['DELETE FROM daily WHERE day < ?', today(now())],
    ])
    log('swept')
  }
}
