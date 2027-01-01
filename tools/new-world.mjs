// Starts a new world from web/src/templates/_starter: npm run world:new -- my-world "My World"
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const [id, name = id?.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())] = process.argv.slice(2),
  dir = (x) => fileURLToPath(new URL(`../web/src/templates/${x}`, import.meta.url))
const stop = (s) => {
  console.error(s)
  process.exit(1)
}
if (!/^[a-z][a-z0-9-]{1,39}$/.test(id ?? ''))
  stop('Give it an id of small letters, digits and hyphens: npm run world:new -- my-world')
if (existsSync(dir(id))) stop(`There is a world called ${id} already.`)
cpSync(dir('_starter'), dir(id), { recursive: true })
const change = (file, f) => writeFileSync(dir(`${id}/${file}`), f(readFileSync(dir(`${id}/${file}`), 'utf8')))
try {
  change('meta.ts', (s) =>
    s.replace("id: '_starter'", `id: '${id}'`).replace("name: 'Starter'", `name: ${JSON.stringify(name)}`),
  )
  change('index.tsx', (s) =>
    s
      .replaceAll('w-starter', 'w-' + id)
      .replace('function Starter', 'function ' + id.replace(/(^|-)(\w)/g, (_, a, c) => c.toUpperCase()))
      .replace(/\/\*\*[\s\S]*?\*\/\n/, ''),
  )
} catch (e) {
  rmSync(dir(id), { recursive: true })
  throw e
}
console.log(
  `Made web/src/templates/${id}\n\nLook at it while you work:\n  npm run dev\n  http://localhost:4321/workbench.html?id=${id}\n`,
)
