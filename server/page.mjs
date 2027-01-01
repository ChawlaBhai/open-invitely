import { NAME } from '../web/src/shared/config.mjs'
import { fnName, title } from '../web/src/shared/names.mjs'
import { shortDay, time } from '../web/src/shared/when.mjs'
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
/** JSON inside a page: no sign in it can end the script or start a tag. */
const inPage = (o) =>
  JSON.stringify(o).replace(/[<>&\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
/** The same invitation as plain text, for a phone on which nothing runs. */
const plain = ({ invite: v }) => {
  const l = v.lang
  return `<h1>${esc(title(v, l))}</h1>${v.guest ? `<p>${esc(v.guest.name)}</p>` : ''}${v.message ? `<p>${esc(v.message)}</p>` : ''}${v.fns.map((f) => `<h2>${esc(fnName(f, l))}${f.off ? (l === 'hi' ? ' (रद्द)' : ' (cancelled)') : ''}</h2><p>${esc([shortDay(f.date, l), time(f.time, l)].filter(Boolean).join(', '))}</p><p>${esc([f.place, f.addr].filter(Boolean).join(', '))}</p>${f.dress ? `<p>${esc(f.dress)}</p>` : ''}${f.note ? `<p>${esc(f.note)}</p>` : ''}`).join('')}${v.hosts ? `<p>${esc(v.hosts)}</p>` : ''}`
}
/**
 * A guest's page is the site's own index.html with the invitation written into it, so the phone draws it without asking for anything more,
 * and a chat app finds a title and a picture. `shell()` gives index.html, `csp(html)` the rules for it, `parts` which files each world needs first.
 */
export function pages(shell, csp = () => '', parts = {}) {
  const head = (id) =>
    (parts[id] ?? [])
      .map((f) =>
        f.endsWith('.css') ? `<link rel="stylesheet" href="/${f}">` : `<link rel="modulepreload" href="/${f}">`,
      )
      .join('')
  const fill = async ({ LANG, TITLE, DESC, IMG, HEAD, DATA, PLAIN }) => {
    const html = await shell(),
      og = IMG
        ? `<meta property="og:title" content="${TITLE}"><meta property="og:description" content="${DESC}"><meta property="og:image" content="${IMG}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`
        : ''
    return html
      .replace('<html lang="en">', () => `<html lang="${LANG}">`)
      .replace(/<title>.*?<\/title>/s, () => `<title>${TITLE}</title>`)
      .replace(/<link rel="manifest"[^>]*>/, '')
      .replace('</head>', () => `<meta name="robots" content="noindex, nofollow, noarchive">${og}${HEAD}</head>`)
      .replace(
        '<div id="root"></div>',
        () =>
          `<script type="application/json" id="inv">${DATA}</script><div id="root"></div><noscript>${PLAIN}</noscript>`,
      )
  }
  return {
    csp: async () => csp(await shell()),
    gone: () =>
      fill({
        LANG: 'en',
        TITLE: NAME,
        DESC: '',
        IMG: '',
        HEAD: '',
        DATA: inPage({ gone: true }),
        PLAIN: '<h1>This link does not open any more.</h1><p>यह लिंक अब नहीं खुलता।</p>',
      }),
    guest: (s, { link, face }) => {
      const l = s.invite.lang,
        g = s.invite.guest,
        who = g ? g.name + (g.whole ? (l === 'hi' ? ' सपरिवार' : ' and family') : '') : ''
      return fill({
        LANG: l,
        TITLE: esc(who ? (l === 'hi' ? `${who}, आपको न्योता है` : `${who}, you are invited`) : title(s.invite, l)),
        DESC: esc(
          who
            ? title(s.invite, l) + (l === 'hi' ? '। खोलिए और जवाब दीजिए।' : '. Open it, and tell us if you can come.')
            : l === 'hi'
              ? 'खोलिए और जवाब दीजिए।'
              : 'Open it, and tell us if you can come.',
        ),
        IMG: esc(face),
        HEAD: head(s.design),
        DATA: inPage({ ...s, link }),
        PLAIN: plain(s),
      })
    },
    still: (s) =>
      fill({
        LANG: s.invite.lang,
        TITLE: NAME,
        DESC: '',
        IMG: '',
        HEAD: head(s.design),
        DATA: inPage({ ...s, still: true }),
        PLAIN: '',
      }),
  }
}
