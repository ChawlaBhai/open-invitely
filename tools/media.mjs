/**
 * The pictures of the README: npm run media [-- hero worlds families maker plates workbench privacy social]
 * Everything shown is this project, running, with made-up people. It starts its own server with its own data in work/.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { serve } from '../server/start.mjs'
import { curve, filmer } from './stage.mjs'
import { ROOT } from './lib.mjs'

const OUT = ROOT + 'docs/media/',
  WORK = ROOT + 'work/media/',
  asked = process.argv.slice(2),
  sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))
rmSync(WORK, { recursive: true, force: true })
mkdirSync(WORK, { recursive: true })
mkdirSync(OUT + 'worlds', { recursive: true })
const site = await serve({ port: 4391, data: WORK + 'data', dev: true, quiet: true }),
  base = site.url,
  studio = await filmer(base, WORK)

// ---- made-up people
const on = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10),
  fn = (id, kind, d, time, place, addr, dress = '') => ({
    id,
    kind,
    name: '',
    date: on(d),
    time,
    place,
    addr,
    map: '',
    dress,
    tone: '',
    note: '',
  })
const FNS = [
    fn('mehn11', 'mehendi', 58, '16:00', 'Malhotra House', 'Civil Lines, Jaipur', 'Something green'),
    fn('hald11', 'haldi', 59, '10:30', 'Malhotra House', 'Civil Lines, Jaipur', 'Yellow'),
    fn('sang11', 'sangeet', 59, '19:30', 'The Courtyard', 'Bani Park, Jaipur', 'Bright and danceable'),
    fn('wedd11', 'wedding', 60, '20:00', 'Samode Bagh', 'Samode, near Jaipur', 'Indian festive'),
    fn('rece11', 'reception', 61, '19:30', 'Clarks Lawn', 'JLN Marg, Jaipur'),
  ],
  ALL = FNS.map((f) => f.id),
  NIGHT = ['sang11', 'wedd11', 'rece11']
async function wedding(design = 'toy-train') {
  const key = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')
  const api = async (method, path, json) => {
    const r = await fetch(`${base}/api/${path}`, {
        method,
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
        body: JSON.stringify(json),
      }),
      j = await r.json()
    if (!r.ok) throw new Error(`${path}: ${JSON.stringify(j)}`)
    return j
  }
  await api('PUT', 'event', {
    start: true,
    data: {
      design,
      kind: 'wedding',
      lang: 'en',
      a: 'Kabir',
      b: 'Riya',
      hosts: 'Kamla and Mohan Malhotra',
      invocation: '॥ श्री गणेशाय नमः ॥',
      message: 'Come hungry, come early, and bring your dancing shoes.',
      hashtag: 'KabirKiRiya',
      story: [],
      ending: '',
      meat: true,
      replyBy: '',
      fns: FNS,
    },
  })
  const list = [
      ['Bua ji', 6, ALL],
      ['Sharma ji', 4, NIGHT],
      ['Rahul and Sneha', 2, NIGHT],
      ['Nani ji', 3, ALL],
      ['Mehta uncle', 4, ['wedd11', 'rece11']],
      ['The office gang', 8, ['rece11']],
      ['Lucknow waale', 5, ALL],
      ['Farah and Imran', 2, NIGHT],
    ].map(([name, seats, fns]) => ({ name, seats, fns, whole: /ji$/.test(name) })),
    v = await api('POST', 'event/families', { list }),
    family = (name) => v.families.find((f) => f.name === name)
  const reply = async (name, n, jain = 0, meat = 0) => {
    const f = family(name),
      r = await fetch(`${base}/api/i/${f.link ?? f.token}/reply`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ n: Object.fromEntries(f.fns.map((id) => [id, n])), jain, meat }),
      })
    if (!r.ok) throw new Error(await r.text())
  }
  return { key, api, family, reply, link: (name) => `/i/${family(name).link ?? family(name).token}` }
}

// ---- how a picture is laid out: the site's own colours and letters
const MARK =
  '<svg viewBox="0 0 32 32" class="mark"><defs><linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffd93d"/><stop offset=".5" stop-color="#ff5c7a"/><stop offset="1" stop-color="#b66bff"/></linearGradient></defs><path fill="url(#mk)" d="M4 30V15C4 8 9 5.500 16 1c7 4.500 12 7 12 14v15z"/><path fill="#070609" d="M10.500 30V17c0-3.600 2.300-5 5.500-7.300 3.200 2.300 5.500 3.700 5.500 7.300v13z"/></svg>'
const HUE = { mehn11: '#5fc27e', hald11: '#ffc93c', sang11: '#c084fc', wedd11: '#ff6b6b', rece11: '#7aa2ff' },
  TITLE = { mehn11: 'Mehendi', hald11: 'Haldi', sang11: 'Sangeet', wedd11: 'Wedding', rece11: 'Reception' }
const page = (body, css = '') => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Anek;src:url(/fonts/app/anek.woff2);font-weight:400 800;font-stretch:75% 125%}
*{margin:0;box-sizing:border-box}html,body{height:100%;overflow:hidden}
body{background:#070609;color:#fbf8f3;font:500 22px/1.4 Anek,sans-serif;position:relative}
.glow{position:absolute;border-radius:50%;filter:blur(90px);opacity:.5}
.mark{width:1em;height:1em;vertical-align:-.12em}
.logo{font-weight:750;font-size:30px;display:flex;align-items:center;gap:12px;letter-spacing:-.02em}
h1{font-weight:800;letter-spacing:-.035em;line-height:.98;font-size:78px}
em{font-style:normal;background:linear-gradient(95deg,#ffd93d,#ff9a3d 28%,#ff5c7a 62%,#b66bff);-webkit-background-clip:text;color:transparent}
.dim{color:#b9b1c2}
.phone{position:absolute;border-radius:54px;background:#000;border:10px solid #1d1a24;box-shadow:0 0 0 1.5px #4b4456,0 40px 90px #000b;overflow:hidden}
.win{position:absolute;border-radius:18px;overflow:hidden;box-shadow:0 0 0 1.5px #3a3444,0 40px 90px #000b;background:#070609}
iframe{border:0;display:block;transform-origin:0 0}
${css}</style>${body}`
/** A phone w pixels wide, with the page in it laid out for 390. */
const phone = (src, x, y, w, h, id = 'phone', more = '') => {
  const s = (w - 20) / 390
  return `<div class="phone" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${more}"><iframe id="${id}" name="${id}" src="${src}" style="width:390px;height:${Math.ceil((h - 20) / s)}px;transform:scale(${s})"></iframe></div>`
}
const frame = (p, name) => p.frames().find((f) => f.name() === name)
const top = (f, selector) =>
  f.locator(selector).evaluateAll((l) => l.map((e) => e.getBoundingClientRect().top + scrollY))
const still = async (file, html, width, height, { scale = 1, type = 'jpeg', before } = {}) => {
  const p = await studio.open(html, width, height, scale)
  await before?.(p)
  await p.waitForTimeout(700)
  await p.screenshot({ path: OUT + file, type, ...(type === 'jpeg' ? { quality: 88 } : {}) })
  await p.context().close()
  console.log(file, Math.round(statSync(OUT + file).size / 1024), 'KB')
}
const shot = async (p) => 'data:image/png;base64,' + (await p.screenshot()).toString('base64')

const SCENES = {
  /** One family's invitation, from the first screen through their three functions. */
  async hero() {
    const w = await wedding()
    const chip = (id) => `<li data-id="${id}" style="--h:${HUE[id]}"><i></i>${TITLE[id]}</li>`
    await studio.film(OUT + 'hero.webp', {
      width: 1200,
      height: 820,
      fps: 20,
      seconds: 11.5,
      quality: 58,
      html: page(
        `<div class="glow" style="left:560px;top:120px;width:620px;height:620px;background:#ff5c7a66"></div><div class="glow" style="left:820px;top:-120px;width:460px;height:460px;background:#b66bff66"></div>
        <div class="text"><p class="logo">${MARK}Invitely</p><h1>An invitation<br>you travel<br><em>through.</em></h1>
        <p class="dim">Sharma ji and family open their link.<br>They are invited to three of the five functions,<br>so there are three stations.</p><ul>${NIGHT.map(chip).join('')}</ul></div>
        ${phone(w.link('Sharma ji'), 752, 26, 380, 768)}`,
        `.text{position:absolute;left:72px;top:96px}.text h1{margin:58px 0 30px;font-size:92px}.text .dim{font-size:25px;line-height:1.36}
        ul{list-style:none;padding:0;display:flex;gap:12px;margin-top:40px}li{display:flex;align-items:center;gap:10px;font-weight:700;font-size:24px;padding:11px 20px 9px;border-radius:14px;background:#1b1822;color:#8d8598;transition:all .35s}
        li i{width:12px;height:12px;border-radius:50%;background:var(--h)}li.on{background:var(--h);color:#0b0910}li.on i{background:#0b0910}`,
      ),
      lead: 1,
      async before(p) {
        const f = frame(p, 'phone'),
          s = await top(f, '.stn'),
          [you] = await top(f, '.you')
        return {
          f,
          at: curve([
            [0, 0],
            [1, 30],
            [2.5, you - 90],
            [3.3, you - 40],
            [4.9, s[0] - 40],
            [5.9, s[0] + 90],
            [7.3, s[1] - 40],
            [8.3, s[1] + 90],
            [9.7, s[2] - 40],
            [11.5, s[2] + 110],
          ]),
        }
      },
      async draw(t, p, { f, at }) {
        await studio.scroll(f, at(t))
        const now = t < 4.2 ? -1 : t < 6.7 ? 0 : t < 9.1 ? 1 : 2
        await p.evaluate(
          (n) => document.querySelectorAll('li').forEach((l, i) => l.classList.toggle('on', i === n)),
          now,
        )
      },
    })
  },

  /** Six short films with round corners and nothing behind them, so they sit on a light page and on a dark one. */
  async worlds() {
    const far = {
      'toy-train': 900,
      noor: 1000,
      'quiet-luxury': 1000,
      diya: 800,
      'jungle-party': 760,
      'trip-around-the-sun': 800,
    }
    const some = Object.keys(far).filter((id) => asked.includes(id))
    for (const [id, y] of Object.entries(far)) {
      if (some.length && !some.includes(id)) continue
      await studio.film(`${OUT}worlds/${id}.webp`, {
        width: 400,
        height: 720,
        fps: 16,
        seconds: 5,
        quality: 55,
        clear: true,
        lead: 3,
        html: `<!doctype html><style>*{margin:0}html,body{background:transparent;overflow:hidden}div{width:400px;height:720px;border-radius:34px;overflow:hidden}iframe{border:0;width:400px;height:720px;display:block}</style><div><iframe name="w" src="/frame?w=${id}&bare&l=en"></iframe></div>`,
        before: async (p) => ({ f: frame(p, 'w') }),
        draw: (t, p, { f }) =>
          studio.scroll(
            f,
            curve([
              [0, 0],
              [1.3, 0],
              [4.4, y],
              [5, y],
            ])(t),
          ),
      })
    }
  },

  /** The same wedding as two families see it: each screen is a real page, scrolled to one function. */
  async families() {
    const w = await wedding(),
      rows = []
    for (const [name, note] of [
      ['Bua ji', 'the groom’s aunt'],
      ['Sharma ji', 'from next door'],
    ]) {
      const p = await studio.browser.newPage({ viewport: { width: 390, height: 790 }, deviceScaleFactor: 1.5 }),
        mine = w.family(name).fns,
        pics = {}
      await p.goto(base + w.link(name))
      await studio.ready(p)
      const at = await top(p.mainFrame(), '.stn')
      for (const [i, id] of mine.entries()) {
        await studio.scroll(p.mainFrame(), at[i] - 10)
        await p.waitForTimeout(900)
        pics[id] = await shot(p)
      }
      await p.close()
      rows.push(
        `<div class="who"><b>${name}</b><span>${note}</span><u>${mine.length} functions</u></div>` +
          ALL.map((id) =>
            pics[id]
              ? `<figure style="--h:${HUE[id]}"><img src="${pics[id]}"></figure>`
              : `<figure class="no"><span>never sent</span></figure>`,
          ).join(''),
      )
    }
    await still(
      'families.jpg',
      page(
        `<div class="glow" style="left:-80px;top:300px;width:420px;height:420px;background:#b66bff55"></div><div class="grid"><div></div>${ALL.map((id) => `<p class="fn" style="--h:${HUE[id]}"><i></i>${TITLE[id]}</p>`).join('')}${rows.join('')}</div>`,
        `.grid{position:absolute;inset:36px 44px;display:grid;grid-template-columns:176px repeat(5,1fr);column-gap:16px;row-gap:22px;align-items:center;align-content:center}
        .fn{display:flex;align-items:center;justify-content:center;gap:9px;font-weight:700;font-size:23px}.fn i{width:12px;height:12px;border-radius:50%;background:var(--h)}
        .who b{display:block;font-size:34px;font-weight:800;letter-spacing:-.02em;line-height:1.1}.who span{display:block;color:#b9b1c2;font-size:20px}.who u{display:inline-block;text-decoration:none;margin-top:14px;padding:6px 13px 4px;border-radius:10px;background:#1b1822;font-size:19px;font-weight:650}
        figure{height:302px;border-radius:22px;overflow:hidden;box-shadow:0 0 0 2px #3a3444}figure img{width:100%;height:100%;object-fit:cover;object-position:0 2%}
        .no{box-shadow:none;border:2px dashed #3a3444;display:grid;place-items:center;color:#8d8598;font-size:20px}`,
      ),
      1200,
      780,
      { scale: 1.25 },
    )
  },

  /** A name typed, a world picked: the preview follows. */
  async maker() {
    const typed = (s, t, from, each = 0.13) => s.slice(0, Math.max(0, Math.floor((t - from) / each)))
    await studio.film(OUT + 'maker.webp', {
      width: 1200,
      height: 760,
      fps: 15,
      seconds: 9.5,
      quality: 80,
      html: page(
        `<div class="win" style="left:28px;top:28px;width:1144px;height:704px"><iframe name="make" src="/create" style="width:1144px;height:704px"></iframe></div>`,
        'body{background:linear-gradient(120deg,#2b1b4d,#7b2f5f 55%,#d8704f)}',
      ),
      async before(p) {
        const f = frame(p, 'make')
        await f.getByRole('button', { name: 'Wedding' }).click()
        await f.getByLabel('The wedding day').fill(on(60))
        for (let i = 0; i < 20; i++) await studio.tick(p, 66)
        await sleep(1500)
        return { f, done: new Set() }
      },
      async draw(t, p, { f, done }) {
        const once = async (at, what) => {
          if (t < at || done.has(at)) return
          done.add(at)
          await what()
          // the preview loads the new world, which takes time that the film does not show
          for (let i = 0; i < 24; i++) {
            await sleep(60)
            await studio.tick(p, 50)
          }
        }
        if (t < 3) {
          await f.getByLabel('One name').fill(typed('Kabir', t, 0.5))
          await f.getByLabel('The other name').fill(typed('Riya', t, 1.4))
          await f.getByLabel('Place').fill(typed('Samode Bagh', t, 2.1, 0.07))
          await sleep(60)
        }
        const next = () => f.getByRole('button', { name: 'Next', exact: true }).click(),
          pick = (name) => f.locator('.wgrid button', { hasText: name }).first().click()
        await once(3.4, next)
        await once(4.3, next)
        await once(5.2, () => pick('Toy Train'))
        await once(6.5, () => pick('Noor'))
        await once(7.8, () => pick('Diya'))
      },
    })
  },

  /** A family replies on a phone, and the host's head count follows. */
  async plates() {
    const w = await wedding()
    await w.reply('Bua ji', 6, 2)
    await w.reply('Mehta uncle', 3, 3)
    await studio.film(OUT + 'plates.webp', {
      width: 1200,
      height: 760,
      fps: 15,
      seconds: 9,
      quality: 80,
      html: page(
        `<div class="win" style="left:28px;top:40px;width:800px;height:680px"><iframe name="host" src="/e#k=${w.key}" style="width:1000px;height:850px;transform:scale(.8)"></iframe></div>
        ${phone(w.link('Sharma ji'), 852, 26, 320, 708, 'guest')}<b id="tap"></b>`,
        'body{background:linear-gradient(120deg,#2b1b4d,#7b2f5f 55%,#d8704f)}#tap{position:absolute;width:44px;height:44px;margin:-22px;border-radius:50%;background:#fff9;border:2px solid #fff;opacity:0;z-index:5}',
      ),
      async before(p) {
        const host = frame(p, 'host'),
          guest = frame(p, 'guest')
        await host.locator('.tabs button[data-t=count]').click()
        await studio.scroll(guest, 1e5)
        for (let i = 0; i < 25; i++) await studio.tick(p, 66)
        const [y] = await top(guest, '.rv')
        await studio.scroll(guest, y - 120)
        return { host, guest, done: new Set(), tapped: -9 }
      },
      async draw(t, p, s) {
        const once = async (at, what) => {
          if (t < at || s.done.has(at)) return
          s.done.add(at)
          await what()
          await sleep(500)
        }
        const tap = async (selector) => {
          const e = s.guest.locator(selector),
            q = await e.evaluate((e) => {
              const b = e.getBoundingClientRect()
              return [b.left + b.width / 2, b.top + b.height / 2]
            }),
            k = 300 / 390
          await p.evaluate(
            ([x, y]) => Object.assign(document.getElementById('tap').style, { left: x + 'px', top: y + 'px' }),
            [862 + q[0] * k, 36 + q[1] * k],
          )
          s.tapped = t
          await e.evaluate((e) => e.click())
        }
        const look = () => s.host.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
        await once(1, () => tap('.rv > .rv-line'))
        await once(2.3, () => tap('.rv-fn:nth-of-type(3) .rv-yn button:last-child'))
        await once(3.5, () => tap('.rv-go'))
        await once(4.4, look)
        await once(5.6, async () => {
          await w.reply('Lucknow waale', 5, 0, 3)
          await look()
        })
        await once(6.4, async () => {
          await w.reply('The office gang', 7, 0, 4)
          await look()
        })
        await once(7.2, async () => {
          await w.reply('Nani ji', 3)
          await look()
        })
        await p.evaluate(
          (o) => (document.getElementById('tap').style.opacity = o),
          Math.max(0, 1 - (t - s.tapped) / 0.4),
        )
      },
    })
  },

  /** A new world in the workbench: the file on the left is really written, and the page follows. */
  async workbench() {
    const dir = ROOT + 'web/src/templates/mango-grove'
    rmSync(dir, { recursive: true, force: true })
    spawnSync(process.execPath, [ROOT + 'tools/new-world.mjs', 'mango-grove', 'Mango Grove'])
    const file = dir + '/index.tsx'
    try {
      const line = (has) =>
        readFileSync(file, 'utf8')
          .split('\n')
          .find((l) => l.includes(has))
      const sky = line('.sky{position:fixed'),
        sun = line('.sun{'),
        hills = line('<path d="M0 70')
      const EDITS = [
        [1, '#bfe3f2,#fdeccf 70%', '#ffd36b,#fff1d6 70%'],
        [
          2.6,
          'left:74%;top:9%;width:130px;height:130px;margin-left:-65px',
          'left:50%;top:6%;width:300px;height:300px;margin-left:-150px',
        ],
        [
          4.4,
          'M0 70Q60 20 130 58T270 46T400 66V120H0z',
          'M0 80Q40 10 90 50Q130 0 190 48Q240 8 290 46Q340 4 400 60V120H0z',
        ],
      ]
      const text = (t) => {
        const of = (s) =>
          EDITS.reduce(
            (s, [at, a, b]) =>
              t < at || !s.includes(a)
                ? s
                : s.replace(
                    a,
                    () =>
                      (t < at + 0.95 ? '\u0003' : '\u0001') +
                      b.slice(0, Math.ceil(((t - at) / 0.9) * b.length)) +
                      '\u0002',
                  ),
            s,
          )
        return [hills.trim(), '', ...[sky, sun].map(of)].map((l, i) => (i ? l : of(l)))
      }
      await studio.film(OUT + 'workbench.webp', {
        width: 1200,
        height: 760,
        fps: 15,
        seconds: 11,
        quality: 80,
        html: page(
          `<div class="win code" style="left:28px;top:60px;width:690px;height:640px"><p><i></i><i></i><i></i>web/src/templates/mango-grove/index.tsx</p><pre></pre><small>npm run world:new -- mango-grove<br>npm run dev</small></div>
          <div class="win" style="left:746px;top:28px;width:426px;height:704px"><iframe name="bench" src="/workbench.html?id=mango-grove&d=wedding" style="width:426px;height:704px"></iframe></div>`,
          `body{background:linear-gradient(120deg,#2b1b4d,#7b2f5f 55%,#d8704f)}.code{background:#100e14;font:500 20px/1.6 ui-monospace,Menlo,monospace}.code p{padding:16px 20px;background:#1b1822;color:#b9b1c2;font-size:16px;display:flex;align-items:center;gap:8px}.code p i{width:12px;height:12px;border-radius:50%;background:#4b4456}.code p i:nth-child(3){margin-right:12px}
          pre{padding:24px 24px;font:inherit;white-space:pre-wrap;word-break:break-word;color:#cfc7d8}pre b{font-weight:600;color:#ffd93d;background:#ffd93d1c;border-radius:4px}pre b.now{border-right:3px solid #ffd93d}small{position:absolute;left:24px;bottom:22px;color:#8d8598;font-size:16px;line-height:1.6}small::first-line{color:#6fdc9b}`,
        ),
        before: async (p) => ({ done: new Set(), p }),
        async draw(t, p, s) {
          const once = async (at, what) => {
            if (t < at || s.done.has(at)) return
            s.done.add(at)
            await what()
          }
          const lines = text(t)
          await p.evaluate((lines) => {
            const safe = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;')
            document.querySelector('pre').innerHTML = lines
              .map((l) =>
                safe(l).replace('\u0001', '<b>').replace('\u0003', '<b class="now">').replace('\u0002', '</b>'),
              )
              .join('\n\n')
              .replace('\n\n\n\n', '\n\n')
          }, lines)
          for (const [at, a, b] of EDITS)
            await once(at + 0.95, async () => {
              writeFileSync(
                file,
                readFileSync(file, 'utf8').replace(a, () => b),
              )
              for (let i = 0; i < 20; i++) {
                await sleep(75)
                await studio.tick(p, 10)
              }
            })
          const people = async (d) => {
            await frame(p, 'bench').getByLabel('People').selectOption(d)
            await sleep(1500)
            await studio.ready(p)
            for (let i = 0; i < 12; i++) await studio.tick(p, 66)
          }
          await once(7, () => people('hi'))
          await once(8.3, () => people('kid'))
          await once(9.6, () => people('long'))
        },
      })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  },

  /** What the browser keeps and what the server has, read from both after a family was added by hand. */
  async privacy() {
    const w = await wedding(),
      c = await studio.browser.newContext({ locale: 'en-IN', viewport: { width: 1280, height: 860 } }),
      p = await c.newPage(),
      sent = []
    p.on('request', (r) => r.url().endsWith('/event/families') && sent.push(r.postData()))
    await p.goto(`${base}/e#k=${w.key}`)
    await p.waitForTimeout(1500)
    await p.getByRole('button', { name: 'Add', exact: true }).click()
    const d = p.getByRole('dialog')
    await d.getByLabel('Name', { exact: true }).fill('Gupta ji')
    await d.getByLabel('WhatsApp number').fill('90000 00012')
    await d.getByRole('button', { name: /^Add/ }).last().click()
    await p.waitForTimeout(1200)
    const phones = await p.evaluate(() => Object.values(JSON.parse(localStorage.invitely3))[0].phones)
    await c.close()
    const db = new DatabaseSync(WORK + 'data/invitely.db', { readOnly: true }),
      id = Object.keys(phones)[0],
      row = db.prepare('SELECT id, name, fns, hash FROM families WHERE id = ?').get(id)
    db.close()
    if (!row || sent.some((s) => s.includes('90000'))) throw new Error('This picture would not be true')
    const say = (o) =>
      Object.entries(o)
        .map(([k, v]) => `<dt>${k}</dt><dd>${String(v)}</dd>`)
        .join('')
    await still(
      'privacy.png',
      page(
        `<section class="a"><h2>In the host’s browser</h2><dl>${say({ id, phone: `<b>${phones[id]}</b>` })}</dl><p>The WhatsApp link is made here. The number has no reason to travel.</p></section>
        <section><h2>In the database</h2><dl>${say({
          id: row.id,
          name: row.name,
          functions: JSON.parse(row.fns)
            .map((x) => TITLE[x])
            .join(', '),
          link: row.hash.slice(0, 20) + '… (a hash)',
        })}</dl><p>There is no column for a number.</p></section>`,
        `body{display:grid;grid-template-columns:1fr 1.25fr;gap:24px;padding:36px}section{background:#100e14;border:1.5px solid #2b2635;border-radius:22px;padding:28px 32px;position:relative}.a{border-color:#ffb45c88}
        h2{font-size:30px;font-weight:800;letter-spacing:-.02em;margin-bottom:18px}dl{display:grid;grid-template-columns:auto 1fr;gap:9px 22px;font:500 20px/1.5 ui-monospace,Menlo,monospace}dt{color:#8d8598}dd{margin:0}dd b{color:#0b0910;background:#ffd93d;padding:2px 10px;border-radius:7px}
        p{position:absolute;left:32px;right:32px;bottom:26px;color:#b9b1c2;font-size:21px}`,
      ),
      1200,
      460,
      { scale: 1.25, type: 'png' },
    )
  },

  /** What a chat or a social site shows with the address of the repository. */
  async social() {
    const w = await wedding()
    await still(
      'social.png',
      page(
        `<div class="glow" style="left:620px;top:40px;width:560px;height:560px;background:#ff5c7a66"></div><div class="glow" style="left:980px;top:-140px;width:420px;height:420px;background:#b66bff66"></div>
        <div style="position:absolute;left:64px;top:84px"><p class="logo" style="font-size:36px">${MARK}Open Invitely</p><h1 style="margin:44px 0 28px;font-size:76px">Every family<br>gets its <em>own</em><br>invitation.</h1><p class="dim" style="font-size:27px">Animated wedding invitations<br>with replies. Open source.</p></div>
        ${phone('/frame?w=noor&bare&l=en', 652, 110, 236, 500, 'n', 'transform:rotate(-5deg)')}${phone('/frame?w=jungle-party&bare&l=en', 1002, 110, 236, 500, 'j', 'transform:rotate(5deg)')}${phone(w.link('Sharma ji'), 812, 56, 272, 566, 't')}`,
      ),
      1280,
      640,
      { type: 'png', before: (p) => p.waitForTimeout(3500) },
    )
  },

  /** Half a minute for a release or a talk: work/media/invitely.mp4. Only when asked for, and it needs ffmpeg. */
  async film() {
    const W = 1440,
      H = 810,
      common = { width: W, height: H, scale: 4 / 3, fps: 30, fade: 0, only: true },
      up = (tag, kind, html, s) => `<${tag} class="up ${kind}" style="animation-delay:${s}s">${html}</${tag}>`,
      UP =
        '.up{animation:up .9s cubic-bezier(.2,.7,.2,1) both}@keyframes up{from{opacity:0;transform:translateY(34px)}}',
      card = (body) =>
        page(
          `<div class="glow" style="left:300px;top:60px;width:840px;height:700px;background:#ff5c7a55"></div><div class="glow" style="left:900px;top:-200px;width:600px;height:600px;background:#b66bff55"></div><div class="c">${body}</div>`,
          `.c{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center}.c h1{font-size:112px;margin:34px 0 26px}.c .dim{font-size:32px}.c .logo{font-size:44px}${UP}`,
        ),
      parts = [],
      part = async (name, seconds, o) =>
        parts.push([await studio.film(`${WORK}film-${name}`, { ...common, seconds, ...o }), seconds])
    await part('start', 3, {
      html: card(up('p', 'logo', MARK + 'Invitely', 0) + up('h1', '', 'Every invite,<br><em>a world.</em>', 0.25)),
    })
    for (const [id, name, far] of [
      ['toy-train', 'Toy Train', 1500],
      ['quiet-luxury', 'The Quiet Luxury', 1300],
      ['noor', 'Noor', 1300],
      ['jungle-party', 'Jungle Party', 900],
      ['diya', 'Diya', 1000],
      ['trip-around-the-sun', 'Another Trip Around the Sun', 1000],
    ])
      await part(id, 4, {
        lead: 2.5,
        html: page(
          `<iframe name="w" src="/frame?w=${id}&bare&l=en" style="width:${W}px;height:${H}px"></iframe><p class="n">${name}</p>`,
          '.n{position:absolute;left:32px;bottom:28px;padding:9px 18px 7px;border-radius:12px;background:#070609d9;font-weight:700;font-size:24px}',
        ),
        before: async (p) => ({ f: frame(p, 'w') }),
        draw: (t, p, { f }) =>
          studio.scroll(
            f,
            curve([
              [0, 0],
              [0.9, 0],
              [3.6, far],
              [4, far],
            ])(t),
          ),
      })
    const families = 'data:image/jpeg;base64,' + readFileSync(OUT + 'families.jpg').toString('base64')
    await part('families', 4.5, {
      html: page(
        `<div style="position:absolute;top:38px;left:0;right:0;text-align:center">${up('h1', 'small', 'Each family sees <em>only its own functions.</em>', 0)}</div><img src="${families}" style="position:absolute;left:220px;top:136px;width:1000px">`,
        `.small{font-size:54px}${UP}`,
      ),
    })
    await part('end', 3.5, {
      html: card(
        up('h1', '', 'Build your own<br><em>world.</em>', 0) +
          up('p', 'dim', 'Open source. Runs on a laptop, no account.<br>github.com/ChawlaBhai/open-invitely', 0.4),
      ),
    })
    const X = 0.4
    let at = 0,
      last = '0:v',
      graph = ''
    parts.forEach(([, s], i) => {
      if (i) {
        graph += `[${last}][${i}:v]xfade=transition=fade:duration=${X}:offset=${(at - X).toFixed(2)}[x${i}];`
        last = 'x' + i
        at -= X
      }
      at += s
    })
    const file = WORK + 'invitely.mp4'
    execFileSync('ffmpeg', [
      ...['-y', '-loglevel', 'error'],
      ...parts.flatMap(([dir]) => ['-framerate', '30', '-i', dir + '/%04d.png']),
      ...['-filter_complex', graph.slice(0, -1), '-map', `[${last}]`],
      ...['-c:v', 'libx264', '-crf', '19', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file],
    ])
    console.log(file, at.toFixed(1), 's', Math.round(statSync(file).size / 1024), 'KB')
  },
}
try {
  for (const [name, make] of Object.entries(SCENES))
    if (asked.length ? asked.includes(name) : name !== 'film') await make()
} finally {
  await studio.close()
  await site.close()
}
process.exit()
