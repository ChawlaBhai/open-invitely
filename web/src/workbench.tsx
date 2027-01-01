/**
 * Shows one world with made-up people, only while you build one: npm run dev, then /workbench.html
 * ?id= which world   &d= which people (fixtures.ts)   &still  as in a picture or a PDF   &bare  without the bar
 */
import { Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { WORLD, WORLDS } from './templates'
import { RsvpContext, StillContext, type RsvpLook } from './templates/kit'
import { FIXTURES } from './templates/fixtures'
const q = new URLSearchParams(location.search),
  id = q.get('id') ?? WORLDS[0]?.id ?? '',
  who = q.get('d') ?? 'wedding',
  C = WORLD[id]
/** A stand-in with the size and shape of the real reply form. */
const Form = ({ look: k }: { look: RsvpLook }) => (
  <div
    style={{
      width: '100%',
      maxWidth: 440,
      margin: '0 auto',
      padding: 24,
      background: k.paper,
      color: k.ink,
      border: `1px solid ${k.line}`,
      borderRadius: k.radius ?? 16,
      fontFamily: k.font,
      textAlign: 'left',
    }}
  >
    <p style={{ fontSize: 18, margin: '0 0 12px' }}>How many of you are coming?</p>
    {['Mehendi', 'Wedding'].map((x) => (
      <p
        key={x}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '14px 0',
          borderTop: `1px solid ${k.line}`,
          margin: 0,
          fontSize: 16,
        }}
      >
        <span>{x}</span>
        <span>−&nbsp; 4 &nbsp;+</span>
      </p>
    ))}
    <button
      style={{
        width: '100%',
        minHeight: 52,
        marginTop: 16,
        border: 0,
        borderRadius: k.radius ?? 12,
        background: k.accent,
        color: k.onAccent,
        fontSize: 17,
      }}
    >
      Send reply
    </button>
  </div>
)
const go = (k: string, v: string | null) => {
  if (v === null) q.delete(k)
  else q.set(k, v)
  location.search = q.toString()
}
const Bar = () => (
  <div
    style={{
      position: 'fixed',
      zIndex: 99,
      left: 12,
      bottom: 12,
      display: 'flex',
      gap: 10,
      padding: '8px 12px',
      borderRadius: 12,
      background: '#111',
      color: '#fff',
      font: '14px/1.6 system-ui',
    }}
  >
    <select aria-label="World" value={id} onChange={(e) => go('id', e.target.value)}>
      {WORLDS.map((w) => (
        <option key={w.id}>{w.id}</option>
      ))}
    </select>
    <select aria-label="People" value={who} onChange={(e) => go('d', e.target.value)}>
      {Object.keys(FIXTURES).map((d) => (
        <option key={d}>{d}</option>
      ))}
    </select>
    <label>
      <input type="checkbox" checked={q.has('still')} onChange={(e) => go('still', e.target.checked ? '1' : null)} />{' '}
      still
    </label>
  </div>
)
createRoot(document.getElementById('root')!).render(
  <StillContext.Provider value={q.has('still')}>
    <RsvpContext.Provider value={Form}>
      <Suspense>{C ? <C invite={FIXTURES[who] ?? FIXTURES.wedding} /> : 'There is no such world.'}</Suspense>
      {!q.has('bare') && <Bar />}
    </RsvpContext.Provider>
  </StillContext.Provider>,
)
