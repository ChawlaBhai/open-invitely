// Brings a font from Google Fonts into this project, so that no visitor ever talks to Google: npm run font -- "Fraunces:wght@300..700"
// Then in a world: import '@/fonts/fraunces.css'  and  font-family: 'Fraunces', serif
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const web = (p) => fileURLToPath(new URL('../web/' + p, import.meta.url))
// Google answers with woff2 files only to a browser it knows
const UA =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36',
  KEEP = ['latin', 'latin-ext', 'devanagari', 'arabic', 'tamil', 'gurmukhi']
for (const spec of process.argv.slice(2)) {
  const slug = spec.split(':')[0].toLowerCase().replace(/ /g, '-')
  if (existsSync(web(`src/fonts/${slug}.css`))) {
    console.log('have', slug)
    continue
  }
  const r = await fetch('https://fonts.googleapis.com/css2?family=' + spec.replace(/ /g, '+') + '&display=swap', {
    headers: { 'user-agent': UA },
  })
  if (!r.ok) {
    console.log('NO', spec, r.status)
    process.exitCode = 1
    continue
  }
  mkdirSync(web(`public/fonts/${slug}`), { recursive: true })
  let out = '',
    n = 0
  const got = {}
  for (const [, set, body] of (await r.text()).matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face \{[^}]+\})/g)) {
    if (!KEEP.includes(set)) continue
    const u = /url\(([^)]+)\)/.exec(body)[1]
    if (!got[u]) {
      got[u] = `/fonts/${slug}/${set}-${n++}.woff2`
      writeFileSync(web('public' + got[u]), Buffer.from(await (await fetch(u)).arrayBuffer()))
    }
    out += body.replace(u, got[u]) + '\n'
  }
  writeFileSync(web(`src/fonts/${slug}.css`), out)
  // the licence travels with the font
  const dir = slug.replace(/-/g, ''),
    licence = await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${dir}/OFL.txt`)
  if (licence.ok) writeFileSync(web(`public/fonts/${slug}/OFL.txt`), await licence.text())
  console.log(
    'ok',
    slug,
    n,
    'files',
    /devanagari/.test(out) ? 'with Hindi' : '',
    licence.ok
      ? ''
      : '\n   No OFL licence found for it. Check its licence by hand before you publish it, and add it to THIRD_PARTY.md.',
  )
}
