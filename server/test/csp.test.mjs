import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { csp } from '../csp.mjs'
import { house } from './help.mjs'

const hash = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`
test('every inline script of our page is let in, however its tag is written, and no other', () => {
  const rules = csp(
    '<script>one()</script><SCRIPT>two()</SCRIPT><script>three()</script ><script src="/x.js"></script>',
  )
  for (const s of ['one()', 'two()', 'three()']) assert.ok(rules.includes(hash(s)), s)
  assert.equal(rules.match(/sha256-/g).length, 3)
  assert.ok(!/script-src[^;]*unsafe-inline/.test(rules))
})
test('what stands in a wrong link never comes back in the page', async () => {
  const h = house()
  for (const bad of ['"><img src=x onerror=alert(1)>', 'javascript:alert(1)', '</script><script>alert(1)</script>'])
    for (const path of ['/i/', '/i/a-b/', '/api/i/']) {
      const r = await h.hit('GET', path + encodeURIComponent(bad))
      assert.equal(r.status, 404)
      assert.ok(!r.text.includes('alert(1)'), path + bad)
    }
})
