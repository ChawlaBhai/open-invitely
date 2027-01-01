/* The local server itself, and what must stay true of the whole repository. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { sqlite, worldIds } from '../node.mjs'
import { serve } from '../start.mjs'
import { WED, newKey } from './help.mjs'

test('there is no place for a phone number in the database', () => {
  const db = sqlite().raw,
    tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all()
  assert.ok(tables.length >= 8)
  for (const { name } of tables)
    for (const c of db.prepare('SELECT name FROM pragma_table_info(?)').all(name))
      assert.ok(!/phone|number|mobile|whatsapp|contact/i.test(c.name), `${name}.${c.name}`)
})

test('every world says who it is', () => {
  const dir = new URL('../../web/src/templates/', import.meta.url)
  assert.ok(worldIds().size >= 1)
  for (const id of worldIds()) {
    const meta = readFileSync(new URL(`${id}/meta.ts`, dir), 'utf8')
    assert.match(meta, new RegExp(`id: '${id}'`), 'the id is the name of the folder')
    assert.ok(readdirSync(new URL(id + '/', dir)).includes('index.tsx'), id)
  }
  assert.ok(!worldIds().has('_starter'))
})

test('the site, the API and the guest page come from one server, and nothing else of the disk does', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'invitely-')),
    dist = join(tmp, 'dist')
  mkdirSync(join(dist, '.vite'), { recursive: true })
  writeFileSync(
    join(dist, 'index.html'),
    '<!doctype html><html lang="en"><head><title>Site</title></head><body><div id="root"></div></body></html>',
  )
  writeFileSync(join(dist, 'a.js'), '1')
  writeFileSync(join(dist, '.vite/manifest.json'), '{}')
  writeFileSync(join(tmp, 'outside.txt'), 'private')
  const s = await serve({ port: 0, dist, data: join(tmp, 'data'), quiet: true })
  // fetch would tidy the address up before sending it
  const raw = (path) =>
    new Promise((ok, no) =>
      request(s.url + '/', { path }, (r) => {
        let t = ''
        r.on('data', (c) => (t += c)).on('end', () => ok({ status: r.statusCode, headers: r.headers, text: t }))
      })
        .on('error', no)
        .end(),
    )
  try {
    for (const p of ['/', '/worlds', '/hi/mine']) assert.match((await raw(p)).text, /<title>Site/, p)
    assert.equal((await raw('/a.js')).text, '1')
    for (const p of ['/../outside.txt', '/%2e%2e/outside.txt', '/..%2foutside.txt', '/.vite/manifest.json', '/no.js'])
      assert.ok([404, 500].includes((await raw(p)).status), p)
    assert.match((await raw('/')).headers['content-security-policy'], /frame-ancestors 'none'/)
    assert.match((await raw('/frame?w=noor')).headers['content-security-policy'], /frame-ancestors 'self'/)

    const key = newKey(),
      ask = (method, path, body) =>
        fetch(s.url + path, {
          method,
          headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }).then((r) => r.json())
    await ask('PUT', '/api/event', { data: WED(), start: true })
    const v = await ask('POST', '/api/event/families', { list: [{ name: 'Sharma ji', fns: ['shaad1'] }] }),
      page = await raw('/i/' + v.families[0].token)
    assert.equal(page.status, 200)
    assert.match(page.text, /<title>Sharma ji and family, you are invited/)
    assert.match(page.headers['cache-control'], /no-store/)
  } finally {
    await s.close()
    rmSync(tmp, { recursive: true, force: true })
  }
})
