/** What app.mjs needs, for this computer: SQLite in a file, files in a folder, the installed Chrome for pictures. Nothing here reaches the internet. */
import { DatabaseSync } from 'node:sqlite'
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { VIEW, shoot } from './shoot.mjs'
const here = (p) => new URL(p, import.meta.url)
export function sqlite(file = ':memory:') {
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON')
  db.exec(readFileSync(here('schema.sql'), 'utf8'))
  return {
    raw: db,
    get: async (q, ...v) => db.prepare(q).get(...v) ?? null,
    all: async (q, ...v) => db.prepare(q).all(...v),
    run: async (q, ...v) => Number(db.prepare(q).run(...v).changes),
    batch: async (list) => {
      db.exec('BEGIN')
      try {
        for (const [q, ...v] of list) db.prepare(q).run(...v)
        db.exec('COMMIT')
      } catch (e) {
        db.exec('ROLLBACK')
        throw e
      }
    },
  }
}
export function folder(dir) {
  mkdirSync(dir, { recursive: true })
  const p = (k) => join(dir, k)
  return {
    get: (k) => readFile(p(k)).catch(() => null),
    put: (k, b) => writeFile(p(k), b),
    del: (k) => rm(p(k), { force: true }),
    list: () => readdir(dir),
  }
}
export const memory = () => {
  const m = new Map()
  return {
    map: m,
    get: async (k) => m.get(k) ?? null,
    put: async (k, b) => void m.set(k, b),
    del: async (k) => void m.delete(k),
    list: async () => [...m.keys()],
  }
}
/** Every folder in templates with a meta.ts is a world. */
export const worldIds = () => {
  const d = here('../web/src/templates/')
  return new Set(
    readdirSync(d, { withFileTypes: true })
      .filter((x) => x.isDirectory() && !x.name.startsWith('_') && existsSync(new URL(`${x.name}/meta.ts`, d)))
      .map((x) => x.name),
  )
}
/** Is there a Chrome to make pictures with? Without one the app works, and the story image and the PDF are not offered. */
export async function hasChrome() {
  try {
    const { chromium } = await import('playwright-core')
    await (await chromium.launch({ channel: 'chrome' })).close()
    return true
  } catch {
    return false
  }
}
/** One Chrome, opened for the first picture and closed when nothing has been asked for a minute. */
export function chrome() {
  let b,
    t,
    busy = 0
  const open = async () => {
    const { chromium } = await import('playwright-core')
    if (b) return b
    const mine = (b = chromium.launch({ channel: 'chrome' })),
      gone = () => {
        if (b === mine) b = null
      }
    mine.then((x) => x.once('disconnected', gone), gone)
    return mine
  }
  return async (o) => {
    clearTimeout(t)
    busy++
    try {
      const { deviceScaleFactor, ...viewport } = VIEW[o.as],
        c = await (await open()).newContext({ viewport, deviceScaleFactor })
      try {
        const pg = await c.newPage()
        return await shoot(
          {
            goto: (...a) => pg.goto(...a),
            screenshot: ({ captureBeyondViewport: all, ...x }) => pg.screenshot(all ? { ...x, fullPage: true } : x),
            evaluate: (f) => pg.evaluate(f),
          },
          o,
        )
      } finally {
        await c.close().catch(() => {})
      }
    } finally {
      if (!--busy) {
        t = setTimeout(() => {
          b?.then(
            (x) => x.close(),
            () => {},
          )
          b = null
        }, 60_000)
        t.unref?.()
      }
    }
  }
}
