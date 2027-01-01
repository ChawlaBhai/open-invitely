/* What a guest, a helper, or somebody who holds nothing must never get or change. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DAY, FAMS, pic, NOT_THEIRS, WED, house, jpeg, leaks, newKey, on, sent } from './help.mjs'
const card = (h, t, o) => h.hit('GET', `/i/${t}`, o)
const reply = (h, t, json, o = {}) => h.hit('POST', `/api/i/${t}/reply`, { json, ...o })
const mine = async (h, key) => (await h.hit('GET', '/api/event', { key })).json
const fam = (v, id) => v.families.find((f) => f.id === id)
const GONE = '{"error":"gone"}'

test('a family sees its own name and its own functions, and nothing of anybody else’s', async () => {
  const h = house(),
    s = await sent(h),
    r = await card(h, s.sharma.token),
    v = r.page
  assert.equal(r.status, 200)
  assert.match(r.text, /<title>Sharma ji and family, you are invited</)
  assert.deepEqual(
    v.invite.fns.map((f) => f.id),
    ['shaad1', 'recep1'],
  )
  assert.deepEqual(v.invite.guest, { name: 'Sharma ji', whole: true, seats: 4 })
  assert.equal(v.invite.a, 'Aarav')
  assert.equal(v.design, 'toy-train')
  assert.equal(v.invite.fns[0].time, '20:15')
  assert.deepEqual(leaks(r.text), [])
  assert.ok(r.text.includes('8:15 pm'), 'readable without JavaScript')
  for (const x of s.all.families) {
    assert.ok(!r.text.includes(x.id))
    if (x.id !== s.sharma.id) assert.ok(!r.text.includes(x.token))
  }
  const b = await card(h, s.bunty.token)
  for (const w of ['Haldighar Lawn', 'haldinote', 'sangeetdress']) assert.ok(b.text.includes(w), w)
  const n = await h.hit('GET', `/i/aarav-weds-meera/${s.sharma.token}`)
  assert.deepEqual(n.page.invite, v.invite, 'the readable part changes nothing')
  assert.equal((await h.hit('GET', `/i/${s.sharma.token}?l=hi`)).page.invite.lang, 'hi')
})
test('a date they are not invited to is nowhere in the page', async () => {
  const h = house(),
    s = await sent(h, WED(), [{ name: 'Sharma ji', seats: 2, fns: ['recep1'] }]),
    r = await card(h, s.sharma.token)
  for (const n of [40, 41, 42]) assert.ok(!r.text.includes(on(n)))
  assert.ok(r.text.includes(on(43)))
  assert.ok(!r.text.includes('Rose Garden'))
})
test('the invitation holds nothing the host did not enter', async () => {
  const h = house(),
    d = WED()
  d.hosts = ''
  d.invocation = ''
  d.fns = [{ id: 'aaaaaa', kind: 'wedding', date: on(20) }]
  const s = await sent(h, d, [{ name: 'Sharma ji', fns: ['aaaaaa'] }]),
    v = (await card(h, s.sharma.token)).page.invite
  assert.deepEqual(v, {
    kind: 'wedding',
    lang: 'en',
    a: 'Aarav',
    b: 'Meera',
    guest: { name: 'Sharma ji', whole: true },
    story: [],
    photos: [],
    fns: [{ id: 'aaaaaa', kind: 'wedding', name: '', date: on(20) }],
  })
})
test('the reply on the card is theirs alone, and headcounts are nowhere', async () => {
  const h = house(),
    s = await sent(h)
  await reply(h, s.bunty.token, { n: { haldi1: 5, sange1: 5, shaad1: 5, recep1: 5 }, jain: 3, note: 'buntynote' })
  const a = await reply(h, s.sharma.token, { n: { shaad1: 3, recep1: 0 }, jain: 1, note: 'sharmanote' })
  assert.equal(a.status, 200)
  assert.deepEqual(Object.keys(a.json), ['reply'])
  assert.deepEqual(a.json.reply.n, { shaad1: 3, recep1: 0 })
  const r = await card(h, s.sharma.token)
  assert.ok(r.text.includes('sharmanote'))
  assert.ok(!r.text.includes('buntynote'))
  assert.deepEqual(leaks(r.text), [])
})
test('a guest can answer only for their own functions, and only sensible numbers', async () => {
  const h = house(),
    s = await sent(h)
  await reply(h, s.sharma.token, {
    n: { shaad1: 2, recep1: 1, haldi1: 4, sange1: 4 },
    seats: 40,
    extra: true,
    fns: ['haldi1'],
    name: 'Badla',
    no: false,
  })
  let v = await mine(h, s.key),
    f = fam(v, s.sharma.id)
  assert.deepEqual(f.reply.n, { shaad1: 2, recep1: 1 })
  assert.equal(f.seats, 4)
  assert.equal(f.name, 'Sharma ji')
  assert.deepEqual(f.fns, ['shaad1', 'recep1'])
  for (const json of [
    {},
    { n: {} },
    { n: { shaad1: 2 } },
    { n: { shaad1: -1, recep1: 0 } },
    { n: { shaad1: 11, recep1: 0 } },
    { n: { shaad1: 1.5, recep1: 0 } },
    { n: { shaad1: '2', recep1: 0 } },
    { n: { shaad1: 2, recep1: 0 }, jain: 3 },
    { n: { shaad1: 1e9, recep1: 0 } },
    { n: null },
  ])
    assert.equal((await reply(h, s.sharma.token, json)).status, 400, JSON.stringify(json))
  v = await mine(h, s.key)
  assert.deepEqual(fam(v, s.sharma.id).reply.n, { shaad1: 2, recep1: 1 })
  assert.equal(fam(v, s.bunty.id).reply, null)
})
test('more people than seats is a question, and only the host answers it', async () => {
  const h = house(),
    s = await sent(h)
  const a = await reply(h, s.sharma.token, { n: { shaad1: 6, recep1: 4 } })
  assert.equal(a.json.reply.asks, 2)
  assert.equal(fam(await mine(h, s.key), s.sharma.id).reply.asks, 2)
  for (const key of [undefined, newKey(), s.sharma.token, s.sharma.token.padEnd(43, 'A')])
    assert.equal((await h.hit('POST', `/api/event/family/${s.sharma.id}`, { key, json: { extra: true } })).status, 404)
  let v = (await h.hit('POST', `/api/event/family/${s.sharma.id}`, { key: s.key, json: { extra: false } })).json
  assert.equal(fam(v, s.sharma.id).reply.n.shaad1, 4)
  assert.equal(fam(v, s.sharma.id).seats, 4)
  assert.equal((await reply(h, s.sharma.token, { n: { shaad1: 6, recep1: 4 } })).status, 400, 'no means no')
  await reply(h, s.bunty.token, { n: { haldi1: 0, sange1: 0, shaad1: 8, recep1: 0 } })
  v = (await h.hit('POST', `/api/event/family/${s.bunty.id}`, { key: s.key, json: { extra: true } })).json
  assert.equal(fam(v, s.bunty.id).seats, 8)
  assert.equal(fam(v, s.bunty.id).reply.asks, 0)
})
test('nothing of the host’s can be read, changed or deleted without the key', async () => {
  const h = house(),
    s = await sent(h),
    d = WED()
  d.a = 'Badla'
  for (const key of [undefined, newKey(), s.sharma.token, s.sharma.token.padEnd(43, '_'), "' OR 1=1 --", s.sharma.id])
    for (const [m, p, json] of [
      ['GET', '/api/event'],
      ['PUT', '/api/event', { data: d, rev: 1 }],
      ['DELETE', '/api/event'],
      ['POST', '/api/event/families', { list: [{ name: 'X' }] }],
      ['POST', `/api/event/family/${s.sharma.id}`, { remove: true }],
      ['POST', `/api/event/family/${s.sharma.id}`, { seats: 40 }],
      ['POST', `/api/event/family/${s.sharma.id}`, { mark: 'sent' }],
      ['POST', '/api/event/helper', { name: 'X' }],
      ['GET', '/api/event/pay'],
      ['POST', '/api/event/pay', {}],
      ['PUT', '/api/event/photos', { order: [] }],
      ['POST', '/api/event/still', { as: 'story', fns: ['shaad1'] }],
      ['PUT', '/api/event/open', { on: true, fns: ['shaad1'] }],
    ]) {
      const r = await h.hit(m, p, { key, json })
      assert.equal(r.status, 404, `${m} ${p}`)
      assert.equal(r.text, GONE)
    }
  for (const p of [
    '/api',
    '/api/',
    '/api/events',
    '/api/i',
    '/api/i/',
    `/api/i/${s.sharma.token}/reply`,
    `/api/event/family/${s.sharma.id}`,
    '/api/event/families',
    '/api/../api/event',
  ]) {
    const r = await h.hit('GET', p)
    assert.equal(r.status, 404, p)
    assert.deepEqual(leaks(r.text), [])
  }
  const v = await mine(h, s.key)
  assert.equal(v.data.a, 'Aarav')
  assert.equal(v.families.length, 3)
})
test('another host’s key opens only that host’s things', async () => {
  const h = house(),
    s = await sent(h),
    t = await sent(h)
  for (const json of [{ remove: true }, { seats: 1 }, { mark: 'sent' }, { extra: true }])
    assert.equal((await h.hit('POST', `/api/event/family/${s.sharma.id}`, { key: t.key, json })).status, 404)
  assert.equal((await mine(h, s.key)).families.length, 3)
})
test('a helper adds families and sees only those', async () => {
  const h = house(),
    s = await sent(h),
    v = (await h.hit('POST', '/api/event/helper', { key: s.key, json: { name: 'Bua-ji' } })).json,
    key = v.helpers[0].key
  assert.match(key, /^[\w-]{43}$/)
  let m = (await h.hit('GET', '/api/event', { key })).json
  assert.equal(m.role, 'helper')
  assert.deepEqual(m.families, [])
  for (const k of ['helpers', 'paid', 'rights', 'open', 'photos']) assert.ok(!(k in m), k)
  assert.deepEqual(leaks(JSON.stringify(m), ['Sharma', 'Alagpariwar', 'Doosre', s.key]), [])
  m = (await h.hit('POST', '/api/event/families', { key, json: { list: [{ name: 'Lucknow waale', seats: 3 }] } })).json
  assert.equal(m.families.length, 1)
  const own = m.families[0].id
  assert.equal((await h.hit('POST', `/api/event/family/${own}`, { key, json: { seats: 5 } })).status, 200)
  for (const [a, p, json] of [
    ['POST', `/api/event/family/${s.sharma.id}`, { remove: true }],
    ['PUT', '/api/event', { data: WED(), rev: 1 }],
    ['PUT', '/api/event', { data: WED(), start: true }],
    ['DELETE', '/api/event'],
    ['PUT', '/api/event/open', { on: true, fns: ['shaad1'] }],
    ['PUT', '/api/event/photos', { order: [] }],
    ['POST', '/api/event/still', { as: 'pdf', fns: ['shaad1'] }],
    ['POST', '/api/event/helper', { name: 'x' }],
    ['DELETE', `/api/event/helper/${v.helpers[0].id}`],
  ])
    assert.equal((await h.hit(a, p, { key, json })).status, 404, p)
  const n = (await h.hit('DELETE', `/api/event/helper/${v.helpers[0].id}`, { key: s.key })).json
  assert.equal(n.families.length, 4, 'the families stay')
  assert.equal((await h.hit('GET', '/api/event', { key })).status, 404, 'the helper does not')
})
test('taken back, deleted, never made, badly written: the same answer, letter for letter', async () => {
  const h = house(),
    s = await sent(h),
    d = await sent(h)
  await h.hit('POST', `/api/event/family/${s.verma.id}`, { key: s.key, json: { remove: true } })
  await h.hit('DELETE', '/api/event', { key: d.key })
  const never = newKey().slice(0, 22),
    first = (await card(h, never)).text
  for (const t of [s.verma.token, d.sharma.token, never, 'x', "a'b", '%25']) {
    const c = await card(h, encodeURIComponent(t))
    assert.equal(c.status, 404)
    assert.equal(c.text, first)
    const r = await reply(h, encodeURIComponent(t), { n: { shaad1: 1 } })
    assert.equal(r.status, 404)
    assert.equal(r.text, GONE)
    for (const p of ['face.jpg', 'aaaaaaaaaaaaaaaa.jpg', 'shaad1.ics'])
      assert.equal((await h.hit('GET', `/i/${encodeURIComponent(t)}/${p}`)).text, GONE)
  }
})
test('maps and calendars only for their own functions', async () => {
  const h = house(),
    s = await sent(h)
  const c = await h.hit('GET', `/i/${s.sharma.token}/shaad1.ics`)
  assert.equal(c.status, 200)
  assert.match(c.headers.get('content-type'), /text\/calendar/)
  assert.match(c.text, /SUMMARY:Wedding: Aarav & Meera/)
  assert.match(c.text, /LOCATION:Rose Garden\\, Ring Road\\, Jaipur/)
  assert.match(c.text, new RegExp(`DTSTART:${on(42).replace(/-/g, '')}T144500Z`))
  assert.ok(!c.text.includes('DTEND'))
  for (const id of ['haldi1', 'sange1', 'nothin'])
    assert.equal((await h.hit('GET', `/i/${s.sharma.token}/${id}.ics`)).status, 404)
})
test('a correction shows only where the host asked and only to those it concerns', async () => {
  const h = house(),
    s = await sent(h),
    d = WED()
  d.fns[0].time = '11:30'
  d.fns[2].time = '21:00'
  d.fns[2].place = 'Rose Gardn'
  d.fns[3].place = 'Hotel Receptionghar Two'
  h.clock.t += 1000
  const v = (
    await h.hit('PUT', '/api/event', {
      key: s.key,
      json: { data: d, rev: 1, slip: ['haldi1', 'shaad1'], slips: { recep1: { at: 1, was: { time: 'x' } } } },
    })
  ).json
  assert.deepEqual(v.slips.shaad1.was, { time: '20:15', place: 'Rose Garden' })
  assert.deepEqual(Object.keys(v.slips).sort(), ['haldi1', 'shaad1'])
  const a = (await card(h, s.sharma.token)).page,
    w = a.invite.fns[0]
  assert.equal(w.time, '21:00')
  assert.deepEqual(w.was, { time: '8:15 pm', place: 'Rose Garden' })
  assert.ok(!a.invite.fns[1].was)
  assert.equal(a.invite.fns[1].place, 'Hotel Receptionghar Two')
  assert.deepEqual(
    a.news.map((n) => n.id),
    ['shaad1'],
  )
  assert.equal((await card(h, s.bunty.token)).page.news.length, 2)
  h.clock.t += 1000
  const late = (
    await h.hit('POST', '/api/event/families', { key: s.key, json: { list: [{ name: 'Late' }] } })
  ).json.families.at(-1)
  assert.deepEqual((await card(h, late.token)).page.news, [], 'nothing changed for somebody asked afterwards')
  d.fns[3].off = true
  await h.hit('PUT', '/api/event', { key: s.key, json: { data: d, rev: 2, slip: ['recep1'] } })
  assert.equal((await card(h, s.sharma.token)).page.invite.fns[1].off, true)
  assert.equal((await h.hit('GET', `/i/${s.sharma.token}/recep1.ics`)).status, 404)
})
test('an old phone cannot undo a newer change, or bring back what was deleted', async () => {
  const h = house(),
    s = await sent(h)
  await h.hit('PUT', '/api/event', { key: s.key, json: { data: WED(), rev: 1 } })
  assert.equal((await h.hit('PUT', '/api/event', { key: s.key, json: { data: WED(), rev: 1 } })).status, 409)
  await h.hit('DELETE', '/api/event', { key: s.key })
  assert.equal((await h.hit('PUT', '/api/event', { key: s.key, json: { data: WED(), rev: 2 } })).status, 404)
})
test('a phone number typed for a guest is not kept', async () => {
  const h = house(),
    s = await sent(h, WED(), [
      { name: 'Sharma ji 98765 43210', seats: 2 },
      { name: 'Gupta +91-९८७६५४३२१०', seats: 2 },
    ])
  const names = s.all.families.map((f) => f.name)
  assert.deepEqual(names, ['Sharma ji', 'Gupta'])
  await reply(h, s.all.families[0].token, {
    n: { haldi1: 1, sange1: 1, shaad1: 1, recep1: 1 },
    note: 'call me 98765 43210',
  })
  const v = JSON.stringify(await mine(h, s.key))
  assert.ok(!/98765|९८७६५/.test(v))
  await h.hit('POST', '/api/event/families', {
    key: s.key,
    json: { list: [{ name: 'Rao', phone: '9876543210', tel: '9876543210' }] },
  })
  assert.ok(!JSON.stringify(h.sql.raw.prepare('SELECT * FROM families').all()).includes('98765'))
})
test('typing can’t become code on a guest’s or the host’s phone', async () => {
  const h = house(),
    x = '</script><img src=x onerror=alert(1)>"\'&'
  const d = WED()
  Object.assign(d, { a: x, hosts: x, message: x, story: [{ title: x, text: x }] })
  for (const f of d.fns) Object.assign(f, { place: x, dress: x, note: x, name: x.slice(0, 40), map: '' })
  const s = await sent(h, d, [{ name: x, seats: 2 }])
  const t = s.all.families[0].token
  await reply(h, t, { n: { haldi1: 1, sange1: 1, shaad1: 1, recep1: 1 }, note: x })
  const r = await card(h, t)
  assert.equal(r.status, 200)
  assert.ok(!r.text.includes('<img src=x'))
  assert.equal(r.text.match(/<\/script>/g).length, r.text.match(/<script/g).length)
  assert.ok(r.page.invite.a.startsWith('</script><img'))
  for (const map of [
    'javascript:alert(1)',
    'http://maps.google.com/x',
    'https://evil.example/maps',
    'https://maps.google.com@evil.example/',
    'https://google.com.evil.example/maps',
  ]) {
    const e = WED()
    e.fns[0].map = map
    assert.equal(
      (await h.hit('PUT', '/api/event', { key: newKey(), json: { data: e, start: true } })).json.error,
      'map',
      map,
    )
  }
  assert.match(r.headers.get('content-security-policy'), /script-src 'self' 'sha256-[A-Za-z0-9+\/=]{44}';/)
})
test('the picture for WhatsApp: only through a link, with nothing hidden inside, and gone when the names change', async () => {
  const h = house(),
    s = await sent(h),
    put = (body, key = s.key) => h.hit('PUT', '/api/event/face', { key, body, headers: pic })
  assert.equal((await h.hit('GET', `/i/${s.sharma.token}/face.jpg`)).status, 404)
  assert.ok((await card(h, s.sharma.token)).text.includes('/previews/toy-train-og.jpg'))
  assert.equal((await put(jpeg())).status, 200)
  assert.equal((await put(jpeg())).status, 200)
  const r = await h.hit('GET', `/i/${s.sharma.token}/face.jpg`)
  assert.equal(r.status, 200)
  assert.equal(r.headers.get('content-type'), 'image/jpeg')
  for (const w of ['Exif', 'GPS', 'SM-S901E', 'comment', 'trailing'])
    assert.ok(!r.buf.toString('latin1').includes(w), w)
  assert.ok((await card(h, s.sharma.token)).text.includes(`/i/${s.sharma.token}/face.jpg`))
  for (const body of [Buffer.from('<svg onload=alert(1)>'.padEnd(200)), Buffer.alloc(300)])
    assert.equal((await put(body)).status, 400)
  assert.equal((await put(jpeg(), newKey())).status, 404)
  const d = WED()
  d.a = 'Aarush'
  await h.hit('PUT', '/api/event', { key: s.key, json: { data: d, rev: 1 } })
  assert.equal((await h.hit('GET', `/i/${s.sharma.token}/face.jpg`)).status, 404)
})
test('delete leaves nothing behind', async () => {
  const h = house(),
    s = await sent(h)
  await h.hit('PUT', '/api/event/face', { key: s.key, body: jpeg(), headers: pic })
  await h.hit('POST', '/api/event/photo', { key: s.key, body: jpeg(), headers: pic })
  await h.hit('POST', '/api/event/helper', { key: s.key, json: { name: 'Bua' } })
  await reply(h, s.verma.token, { n: { shaad1: 2 } })
  assert.equal(h.files.map.size, 2)
  await h.hit('DELETE', '/api/event', { key: s.key })
  assert.equal(h.files.map.size, 0)
  for (const t of ['events', 'families', 'replies', 'helpers', 'files', 'trash'])
    assert.equal((await h.sql.get(`SELECT COUNT(*) AS n FROM ${t}`)).n, 0, t)
  assert.equal((await h.sql.get("SELECT n FROM store WHERE k = 'bytes'")).n, 0)
})
test('when the first functions are over, a family can still answer for the rest, and its old answers stand', async () => {
  const h = house(),
    s = await sent(h)
  await reply(h, s.bunty.token, { n: { haldi1: 5, sange1: 4, shaad1: 6, recep1: 0 } })
  h.clock.t += 41 * DAY // the haldi was yesterday
  const a = await reply(h, s.bunty.token, { n: { haldi1: 1, sange1: 3, shaad1: 2, recep1: 2 } })
  assert.equal(a.status, 200)
  assert.deepEqual(a.json.reply.n, { haldi1: 5, sange1: 3, shaad1: 2, recep1: 2 })
  const f = (
      await h.hit('POST', '/api/event/families', {
        key: s.key,
        json: { list: [{ name: 'Late', seats: 2, fns: ['haldi1', 'shaad1'] }] },
      })
    ).json.families.at(-1),
    b = await reply(h, f.token, { n: { shaad1: 2 } })
  assert.equal(b.status, 200)
  assert.deepEqual(b.json.reply.n, { shaad1: 2 })
})
test('ninety days after the last function everything goes by itself', async () => {
  const h = house(),
    s = await sent(h)
  await reply(h, s.verma.token, { n: { shaad1: 2 } })
  h.clock.t += (43 + 89) * DAY
  await h.app.sweep()
  assert.equal((await card(h, s.sharma.token)).status, 200)
  assert.equal((await reply(h, s.verma.token, { n: { shaad1: 1 } })).json.error, 'closed')
  h.clock.t += 2 * DAY
  assert.equal((await card(h, s.sharma.token)).status, 404, 'even before the sweep')
  assert.equal((await h.hit('GET', '/api/event', { key: s.key })).status, 404)
  await h.app.sweep()
  for (const t of ['events', 'families', 'replies'])
    assert.equal((await h.sql.get(`SELECT COUNT(*) AS n FROM ${t}`)).n, 0, t)
})
test('the database alone opens nothing', async () => {
  const h = house(),
    s = await sent(h),
    v = (await h.hit('POST', '/api/event/helper', { key: s.key, json: { name: 'Bua' } })).json
  const dump = JSON.stringify(
    ['events', 'families', 'helpers', 'replies'].map((t) => h.sql.raw.prepare(`SELECT * FROM ${t}`).all()),
  )
  for (const w of [s.key, s.sharma.token, s.bunty.token, v.helpers[0].key]) assert.ok(!dump.includes(w))
})
test('logs hold no names, links or keys', async () => {
  const h = house(),
    s = await sent(h)
  await reply(h, s.verma.token, { n: { shaad1: 2 } })
  h.sql.get = async () => {
    throw new Error('Sharma ' + s.sharma.token)
  }
  const r = await card(h, s.sharma.token)
  assert.equal(r.status, 502)
  assert.equal(r.text, '{"error":"again"}')
  for (const l of h.logs)
    assert.match(l, /^(new|saved|families|helper|reply|deleted|swept|file delete put off|broke: [A-Za-z]+)$/)
})
test('another website can’t use a visitor’s phone against them', async () => {
  const h = house(),
    s = await sent(h),
    json = { n: { shaad1: 1, recep1: 1 } }
  for (const headers of [{ origin: 'https://evil.example' }, { 'sec-fetch-site': 'cross-site' }])
    assert.equal((await reply(h, s.sharma.token, json, { headers })).status, 404)
  assert.equal(
    (
      await h.hit('POST', `/api/i/${s.sharma.token}/reply`, {
        body: JSON.stringify(json),
        headers: { 'content-type': 'text/plain' },
      })
    ).status,
    415,
  )
  const r = await card(h, s.sharma.token)
  assert.equal(r.headers.get('x-frame-options'), 'DENY')
})
test('no card is kept by a cache or a search engine', async () => {
  const h = house(),
    s = await sent(h)
  for (const r of [
    await card(h, s.sharma.token),
    await h.hit('GET', '/api/event', { key: s.key }),
    await card(h, 'x'),
  ]) {
    assert.match(r.headers.get('cache-control'), /no-store/)
    assert.match(r.headers.get('x-robots-tag'), /noindex/)
    assert.equal(r.headers.get('referrer-policy'), 'no-referrer')
  }
})
test('too many tries are slowed down', async () => {
  const { limiter } = await import('../limit.mjs')
  const h = house({ limit: limiter() })
  let last
  for (let i = 0; i < 301; i++) last = await card(h, newKey().slice(0, 22))
  assert.equal(last.status, 429)
  const g = house({ limit: limiter() })
  for (let i = 0; i < 11; i++)
    last = await g.hit('PUT', '/api/event', { key: newKey(), json: { data: WED(), start: true } })
  assert.equal(last.status, 429)
})
// ---- the open link
const open = (h, key, json) => h.hit('PUT', '/api/event/open', { key, json })
test('the open link shows only what the host opened, and a reply becomes a line in the list', async () => {
  const h = house(),
    s = await sent(h)
  assert.equal((await open(h, s.key, { on: true, fns: [] })).status, 400)
  const v = (await open(h, s.key, { on: true, fns: ['shaad1', 'nothin'] })).json
  assert.match(v.open.link, /^aarav-weds-meera-[a-z2-7]{12}$/)
  assert.deepEqual(v.open.fns, ['shaad1'])
  const r = await card(h, v.open.link)
  assert.equal(r.status, 200)
  assert.deepEqual(
    r.page.invite.fns.map((f) => f.id),
    ['shaad1'],
  )
  assert.ok(r.page.anyone)
  assert.ok(!r.page.invite.guest)
  assert.deepEqual(leaks(r.text.replaceAll('Hotel Receptionghar', '')), [])
  assert.ok(!r.text.includes('Receptionghar') && !r.text.includes('Sharma'))
  assert.equal((await reply(h, v.open.link, { n: { shaad1: 2 } })).json.error, 'name')
  assert.equal((await reply(h, v.open.link, { n: { shaad1: 99 }, name: 'X' })).status, 400)
  const a = await reply(h, v.open.link, { n: { shaad1: 3, recep1: 3 }, name: 'Tara 98765 43210', note: 'yay' })
  assert.equal(a.status, 200)
  assert.match(a.json.token, /^[\w-]{22}$/)
  const f = (await mine(h, s.key)).families.find((x) => x.walkin)
  assert.deepEqual([f.name, f.walkin, f.fns, f.reply.n], ['Tara', true, ['shaad1'], { shaad1: 3 }])
  assert.equal((await reply(h, a.json.token, { n: { shaad1: 1 } })).status, 200)
  const back = (await h.hit('GET', `/api/i/${a.json.token}`)).json
  assert.equal(back.reply.n.shaad1, 1)
  assert.equal((await mine(h, s.key)).families.length, 4, 'changed, not written twice')
  assert.equal((await card(h, v.open.link)).page.reply, null, 'nobody else sees it')
})
test('stopped, the open link is dead for good; started again, it is another one', async () => {
  const h = house(),
    s = await sent(h),
    a = (await open(h, s.key, { on: true, fns: ['shaad1'] })).json.open.link
  await open(h, s.key, { on: false })
  assert.equal((await card(h, a)).status, 404)
  assert.equal((await reply(h, a, { n: { shaad1: 1 }, name: 'T' })).status, 404)
  const b = (await open(h, s.key, { on: true })).json.open.link
  assert.notEqual(a, b)
  assert.equal((await card(h, a)).status, 404)
  assert.equal((await card(h, b)).status, 200)
  const c = (await open(h, s.key, { on: true, fresh: true })).json.open.link
  assert.equal((await card(h, b)).status, 404)
  assert.equal((await card(h, c)).status, 200)
  assert.equal((await open(h, s.key, { fns: ['recep1'] })).json.open.link, c, 'other functions, same link')
})
test('five hundred replies through the open link, and no more', async () => {
  const h = house(),
    s = await sent(h),
    l = (await open(h, s.key, { on: true, fns: ['shaad1'] })).json.open.link
  for (let i = 0; i < 500; i++) assert.equal((await reply(h, l, { n: { shaad1: 1 }, name: 'G' + i })).status, 200)
  const r = await reply(h, l, { n: { shaad1: 1 }, name: 'One more' })
  assert.equal(r.status, 409)
  assert.equal(r.json.error, 'crowd')
  assert.equal((await mine(h, s.key)).families.length, 503)
})
