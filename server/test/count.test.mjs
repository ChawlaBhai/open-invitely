import { test } from 'node:test'
import assert from 'node:assert/strict'
import { asksFor, cleanEvent, count, endingOf, hasPhone, isMap, noPhone } from '../../web/src/shared/fields.mjs'
import { time } from '../../web/src/shared/when.mjs'
import { WED, on } from './help.mjs'
test('heads and plates', () => {
  const d = WED(),
    n = (haldi1, shaad1) => ({ haldi1, shaad1 })
  const F = (seats, reply, fns = ['haldi1', 'shaad1']) => ({ seats, fns, reply })
  const c = count(d, [
      F(4, { n: n(2, 4), jain: 1, meat: 0 }),
      F(2, { n: n(0, 5), jain: 0, meat: 1 }),
      F(0, { n: n(9, 12), jain: 12, meat: 0 }),
      F(5, null),
      F(0, null),
      F(3, null, ['shaad1']),
    ]),
    h = c[0],
    s = c.find((x) => x.id === 'shaad1')
  assert.deepEqual([h.yes, h.jain, h.veg, h.no, h.wait, h.waitSeats, h.waitOpen], [11, 10, 1, 1, 2, 5, 1])
  assert.deepEqual([s.yes, s.jain, s.meat, s.veg, s.ask, s.wait, s.waitSeats, s.invited], [18, 13, 1, 4, 3, 3, 8, 6])
  for (const x of c) assert.equal(x.veg + x.jain + x.meat, x.yes)
})
test('small things', () => {
  assert.equal(noPhone('Sharma ji, 98765 43210'), 'Sharma ji')
  assert.equal(noPhone('Flat 402, 2027'), 'Flat 402, 2027')
  assert.ok(hasPhone('+91 98765-43210'))
  assert.equal(asksFor({ seats: 0 }, { n: { a: 20 } }), 0)
  assert.ok(isMap('https://maps.app.goo.gl/abc'))
  assert.ok(!isMap('x'))
  assert.deepEqual(
    [
      time('00:00', 'en'),
      time('12:00', 'en'),
      time('12:30', 'en'),
      time('19:05', 'hi'),
      time('10:00', 'hi'),
      time('20:00', 'hi'),
    ],
    ['12 midnight', '12 noon', '12:30 pm', 'शाम 7:05 बजे', 'सुबह 10 बजे', 'रात 8 बजे'],
  )
  const w = (f) => {
    const d = WED()
    f(d)
    return cleanEvent(d, Date.now(), null, (id) => id === 'toy-train').wrong
  }
  assert.equal(
    w((d) => {
      d.fns[0].date = '2027-02-30'
    }),
    'date',
  )
  assert.equal(
    w((d) => {
      d.fns[0].date = on(-3)
    }),
    'past',
  )
  assert.equal(
    w((d) => {
      d.fns[1].id = 'haldi1'
    }),
    'shape',
  )
  assert.equal(
    w((d) => {
      d.b = ' '
    }),
    'b',
  )
  assert.equal(
    w(() => {}),
    undefined,
  )
  for (const [k, v, code] of [
    ['design', 'north', 'design'],
    ['design', '../x', 'design'],
    ['kind', 'divorce', 'kind'],
    ['fns', [], 'fns'],
    ['replyBy', 'soon', 'replyBy'],
  ])
    assert.equal(
      w((d) => {
        d[k] = v
      }),
      code,
      k,
    )
})
test('every field of an event is cut to size and nothing unknown gets in', () => {
  const d = WED(),
    x = 'x'.repeat(2000)
  Object.assign(d, {
    message: x,
    invocation: x,
    hashtag: '#Kabir Ki Riya' + x,
    hosts: x,
    secret: 1,
    ending: 'Kabir & Riya!!',
    story: Array.from({ length: 9 }, () => ({ title: x, text: x, img: 'y' })),
  })
  d.fns[0].evil = 1
  d.fns[0].tone = 'rainbow'
  const { data: c } = cleanEvent(d, Date.now())
  assert.equal(c.message.length, 80)
  assert.equal(c.invocation.length, 80)
  assert.ok(c.hashtag.startsWith('KabirKiRiya') && c.hashtag.length <= 80)
  assert.equal(c.story.length, 4)
  assert.deepEqual(Object.keys(c.story[0]), ['title', 'text'])
  assert.equal(c.story[0].text.length, 500)
  assert.equal(c.ending, 'kabir-riya')
  assert.ok(!('secret' in c) && !('evil' in c.fns[0]))
  assert.equal(c.fns[0].tone, '')
  const many = WED()
  many.fns = Array.from({ length: 13 }, (_, i) => ({ id: 'fn' + String(1000 + i), kind: 'puja', date: on(5) }))
  assert.equal(cleanEvent(many, Date.now()).wrong, 'many')
  many.fns.pop()
  assert.equal(cleanEvent(many, Date.now()).data.fns.length, 12)
  assert.equal(endingOf({ kind: 'wedding', a: 'Aarav', b: 'Meera' }), 'aarav-weds-meera')
  assert.equal(endingOf({ kind: 'wedding', a: 'कबीर', b: 'रिया' }), '')
  const p = WED()
  p.kind = 'party'
  delete p.b
  assert.equal(cleanEvent(p, Date.now()).wrong, undefined)
  p.kind = 'birthday'
  p.age = 500
  assert.equal(cleanEvent(p, Date.now()).wrong, 'age')
})
