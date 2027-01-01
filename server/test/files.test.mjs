/* Photos, the storage cap, made pictures: every limit is on the server. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DAY, WED, house, jpeg, newKey, pic, sent } from './help.mjs'
const up = (h, key, body = jpeg()) => h.hit('POST', '/api/event/photo', { key, body, headers: pic }),
  bytes = async (h) => (await h.sql.get("SELECT n FROM store WHERE k = 'bytes'")).n
const day = { photos: 1e4, faces: 1e4, starts: 1e4, stills: 10 }
test('twelve photos, in the order the host gives them', async () => {
  const h = house(),
    s = await sent(h),
    ids = []
  for (let i = 0; i < 12; i++) {
    const r = await up(h, s.key)
    assert.equal(r.status, 200)
    ids.push(r.json.id)
  }
  const r = await up(h, s.key)
  assert.equal(r.status, 409)
  assert.equal(r.json.error, 'photos')
  const v = (
    await h.hit('PUT', '/api/event/photos', {
      key: s.key,
      json: { order: [ids[3], ids[0], 'aaaaaaaaaaaaaaaa', ids[3]] },
    })
  ).json
  assert.deepEqual(
    v.photos.map((p) => p.id),
    [ids[3], ids[0]],
  )
  assert.equal((await up(h, s.key)).status, 200)
  const g = (await h.hit('GET', `/i/${s.sharma.token}`)).page.invite.photos
  assert.equal(g.length, 3)
  assert.ok(g[0].endsWith(ids[3] + '.jpg'))
})
test('two phones at once cannot get past twelve', async () => {
  const h = house(),
    s = await sent(h)
  for (let i = 0; i < 10; i++) await up(h, s.key)
  const r = await Promise.all(Array.from({ length: 8 }, () => up(h, s.key)))
  assert.equal(r.filter((x) => x.status === 200).length, 2)
  assert.equal((await h.sql.get("SELECT COUNT(*) AS n FROM files WHERE kind = 'photo'")).n, 12)
  assert.equal(h.files.map.size, 12)
})
test('only a real picture, not too large, with nothing hidden in it', async () => {
  const h = house(),
    s = await sent(h)
  for (const [body, status] of [
    [Buffer.from('<svg onload=alert(1)>'.padEnd(300)), 400],
    [Buffer.from('GIF89a'.padEnd(300)), 400],
    [Buffer.alloc(0), 400],
    [jpeg({ w: 1401 }), 400],
    [jpeg({ h: 4000 }), 400],
    [jpeg({ pad: 260_001 }), 413],
    [jpeg({ w: 1400, h: 1400, pad: 259_000 }), 200],
  ])
    assert.equal((await up(h, s.key, body)).status, status)
  assert.equal(
    (await h.hit('POST', '/api/event/photo', { key: s.key, body: jpeg(), headers: { 'content-type': 'image/png' } }))
      .status,
    415,
  )
  const { url } = (await up(h, s.key)).json,
    r = await h.hit('GET', url)
  assert.equal(r.status, 200)
  for (const w of ['Exif', 'GPS', 'SM-S901E', 'comment', 'trailing'])
    assert.ok(!r.buf.toString('latin1').includes(w), w)
})
test('a photo opens only through a link that is still good', async () => {
  const h = house(),
    s = await sent(h),
    t = await sent(h),
    { id, url } = (await up(h, s.key)).json,
    by = (tok) => h.hit('GET', `/i/${tok}/${id}.jpg`)
  const r = await by(s.sharma.token)
  assert.equal(r.status, 200)
  assert.match(r.headers.get('cache-control'), /^private, max-age=31536000/)
  assert.match(r.headers.get('x-robots-tag'), /noindex/)
  assert.equal((await by(t.sharma.token)).status, 404, 'another event’s link')
  assert.equal((await by(newKey().slice(0, 22))).status, 404)
  for (const u of [
    `/p/${id}`,
    url.slice(0, -2) + 'AA',
    url.replace(id, 'a'.repeat(16)),
    url.replace(/\.[0-9a-z]+\./, '.zzzzzzz.'),
  ])
    assert.equal((await h.hit('GET', u)).status, 404, u)
  await h.hit('POST', `/api/event/family/${s.sharma.id}`, { key: s.key, json: { remove: true } })
  assert.equal((await by(s.sharma.token)).status, 404)
  h.clock.t += 15 * DAY
  assert.equal((await h.hit('GET', url)).status, 404, 'the host’s address runs out')
})
test('only the host adds or removes photos', async () => {
  const h = house(),
    s = await sent(h),
    k = (await h.hit('POST', '/api/event/helper', { key: s.key, json: { name: 'Bua' } })).json.helpers[0].key
  for (const key of [k, newKey(), undefined, s.sharma.token]) assert.equal((await up(h, key)).status, 404)
})
test('so many photos a day from one address, without keeping the address', async () => {
  const h = house({ aDay: { ...day, photos: 3 } }),
    s = await sent(h),
    t = await sent(h)
  for (const k of [s.key, t.key, s.key]) assert.equal((await up(h, k)).status, 200)
  const r = await up(h, t.key)
  assert.equal(r.status, 429)
  assert.equal(r.json.error, 'today')
  assert.ok(!JSON.stringify(h.sql.raw.prepare('SELECT * FROM daily').all()).includes('1.2.3.4'))
  h.clock.t += DAY
  assert.equal((await up(h, s.key)).status, 200)
  await h.app.sweep()
  assert.equal(
    h.sql.raw.prepare('SELECT COUNT(DISTINCT day) AS n FROM daily').get().n,
    1,
    'yesterday’s counts are thrown away',
  )
})
test('so many new events a day from one address', async () => {
  const h = house({ aDay: { ...day, starts: 2 } })
  await sent(h)
  await sent(h)
  const r = await h.hit('PUT', '/api/event', { key: newKey(), json: { data: WED(), start: true } })
  assert.equal(r.json.error, 'today')
})
test('when the storage is full no new photo gets in, and room comes back with a delete', async () => {
  const one = await (async () => {
      const h = house(),
        s = await sent(h)
      await up(h, s.key)
      return bytes(h)
    })(),
    h = house({ cap: one * 2 + 5 }),
    s = await sent(h),
    a = (await up(h, s.key)).json.id
  assert.equal((await up(h, s.key)).status, 200)
  const r = await up(h, s.key)
  assert.equal(r.status, 507)
  assert.equal(r.json.error, 'full')
  assert.equal(await bytes(h), one * 2)
  assert.equal(h.files.map.size, 2)
  const v = (await h.hit('PUT', '/api/event/photos', { key: s.key, json: { order: [a] } })).json
  assert.equal(v.photos.length, 1)
  assert.equal(await bytes(h), one)
  assert.equal((await up(h, s.key)).status, 200)
})
test('a file that could not be written takes no room', async () => {
  const h = house(),
    s = await sent(h),
    put = h.files.put
  h.files.put = async () => {
    throw new Error('no')
  }
  assert.equal((await up(h, s.key)).status, 502)
  h.files.put = put
  assert.equal(await bytes(h), 0)
  assert.equal((await h.sql.get('SELECT COUNT(*) AS n FROM files')).n, 0)
})
test('every night: expired events with their photos, files nobody owns, and a wrong counter', async () => {
  const h = house(),
    s = await sent(h),
    d = WED()
  for (const f of d.fns) f.date = new Date(Date.parse(f.date) + 300 * DAY).toISOString().slice(0, 10)
  const t = await sent(h, d)
  await up(h, s.key)
  await up(h, t.key)
  h.files.map.set('nobodysfile22222', Buffer.from('x'))
  await h.sql.run("UPDATE store SET n = 999999 WHERE k = 'bytes'")
  h.files.del = ((del) => async (k) => {
    if (h.fail) throw new Error('no')
    return del(k)
  })(h.files.del)
  h.clock.t += 140 * DAY
  h.fail = true
  await h.app.sweep()
  assert.equal((await h.sql.get('SELECT COUNT(*) AS n FROM trash')).n, 1)
  h.fail = false
  await h.app.sweep()
  assert.equal(h.files.map.size, 1)
  assert.equal((await h.sql.get('SELECT COUNT(*) AS n FROM events')).n, 1)
  assert.equal((await h.sql.get('SELECT COUNT(*) AS n FROM trash')).n, 0)
  assert.equal(await bytes(h), [...h.files.map.values()][0].length)
})
// ---- made pictures
const make = (h, key, json) => h.hit('POST', '/api/event/still', { key, json })
test('a story image is made once for the same content, counted, and gone after a week', async () => {
  let urls = []
  const h = house({
      shots: async (o) => {
        urls.push(o)
        return new Uint8Array(5000)
      },
    }),
    s = await sent(h)
  const a = await make(h, s.key, { as: 'story', fns: ['shaad1'] })
  assert.equal(a.status, 200)
  assert.equal((await make(h, s.key, { as: 'story', fns: ['shaad1'] })).status, 200)
  assert.equal(urls.length, 1)
  assert.equal(await bytes(h), 5000)
  const r = await h.hit('GET', a.json.url + '?save')
  assert.equal(r.status, 200)
  assert.match(r.headers.get('content-disposition'), /attachment/)
  const d = WED()
  d.a = 'Aarush'
  await h.hit('PUT', '/api/event', { key: s.key, json: { data: d, rev: 1 } })
  await make(h, s.key, { as: 'story', fns: ['shaad1'] })
  assert.equal(urls.length, 2, 'changed, so made again')
  await make(h, s.key, { as: 'pdf', fns: ['shaad1'] })
  assert.equal(urls[2].as, 'pdf')
  h.clock.t += 11 * 6e4
  assert.equal((await h.hit('GET', a.json.url)).status, 404, 'the address lives ten minutes')
  h.clock.t += 8 * DAY
  await h.app.sweep()
  assert.equal(h.files.map.size, 0)
  assert.equal(await bytes(h), 0)
})
test('the page a picture is taken of opens only with its short-lived pass, and shows only the chosen functions', async () => {
  let url
  const h = house({
      shots: async (o) => {
        url = new URL(o.url).pathname
        return new Uint8Array(9)
      },
    }),
    s = await sent(h)
  await make(h, s.key, { as: 'pdf', fns: ['shaad1'], lang: 'hi' })
  const r = await h.hit('GET', url)
  assert.equal(r.status, 200)
  assert.equal(r.page.still, true)
  assert.equal(r.page.as, 'pdf')
  assert.equal(r.page.invite.lang, 'hi')
  assert.deepEqual(
    r.page.invite.fns.map((f) => f.id),
    ['shaad1'],
  )
  assert.ok(!r.page.invite.guest)
  const [, , p] = url.split('/'),
    [body, t, sig] = p.split('.'),
    other = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(body, 'base64url')), f: ['haldi1'] })).toString(
      'base64url',
    )
  for (const x of [body, `${other}.${t}.${sig}`, `${body}.zzzzzz.${sig}`])
    assert.equal((await h.hit('GET', '/still/' + x)).status, 404)
  assert.equal((await h.hit('GET', '/p/' + p)).status, 404, 'one pass does not open another door')
  h.clock.t += 2e5
  assert.equal((await h.hit('GET', url)).status, 404)
})
test('ten new pictures a day for one event, and kind words when the browser is tired', async () => {
  let busy = false,
    n = 0
  const h = house({
      shots: async () => {
        if (busy) {
          const e = new Error('x')
          e.name = 'Busy'
          throw e
        }
        n++
        return new Uint8Array(9)
      },
    }),
    s = await sent(h)
  const d = WED()
  for (let i = 0; i < 10; i++)
    assert.equal(
      (
        await make(h, s.key, {
          as: 'story',
          fns: [d.fns[i % 4].id],
          lang:
            i < 4
              ? 'en'
              : i < 8
                ? 'hi'
                : ((d.hosts = 'H' + i),
                  await h.hit('PUT', '/api/event', { key: s.key, json: { data: d, rev: i - 7 } }),
                  'en'),
        })
      ).status,
      200,
      String(i),
    )
  assert.equal(n, 10)
  assert.equal((await make(h, s.key, { as: 'pdf', fns: ['shaad1'] })).json.error, 'stills')
  busy = true
  const t = await sent(h),
    r = await make(h, t.key, { as: 'pdf', fns: ['shaad1'] })
  assert.equal(r.status, 503)
  assert.equal(r.json.error, 'browser')
  assert.equal((await make(h, t.key, { as: 'exe', fns: ['shaad1'] })).status, 400)
  assert.equal((await make(house(), t.key, { as: 'pdf', fns: ['shaad1'] })).status, 404)
})
test('the PDF is one page, with its links where they stand and every object where the table says', async () => {
  const { pdf } = await import('../shoot.mjs'),
    b = pdf(
      480,
      3500,
      [
        { y: 0, h: 3000, b: new Uint8Array(40).fill(7) },
        { y: 3000, h: 500, b: new Uint8Array(9) },
      ],
      [{ u: 'https://maps.app.goo.gl/a(b)', x: 10, y: 100, w: 90, h: 40 }],
    ),
    s = Buffer.from(b).toString('latin1')
  assert.match(s, /^%PDF-1\.4/)
  assert.match(s, /\/Count 1 /)
  assert.match(s, /MediaBox \[0 0 360 2625\]/)
  assert.match(s, /Rect \[7\.5 2520 75 2550\]/)
  assert.ok(s.includes('a\\(b\\)'))
  const x = +/startxref\n(\d+)/.exec(s)[1]
  assert.equal(s.slice(x, x + 4), 'xref')
  ;[...s.slice(x).matchAll(/^(\d{10}) 00000 n/gm)].forEach((m, i) =>
    assert.equal(s.slice(+m[1]).split(' ')[0], String(i + 1)),
  )
})
