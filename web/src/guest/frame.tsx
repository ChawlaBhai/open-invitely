/** A world inside the site: with made-up people (?w=…&l=…&k=…), or with what the host is typing right now, handed in by the page around it. */
import { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { WORLDS } from '../templates'
import type { Invite, Kind, RsvpLook } from '../templates/kit'
import { RsvpForm } from './Rsvp'
import { sampleFor } from './sample'
import { World } from './World'
import { W } from './words'
import '../app/fonts.css'
import './guest.css'
const q = new URLSearchParams(location.search),
  l = q.get('l') === 'hi' ? 'hi' : 'en'
function Frame() {
  const [s, set] = useState<{ design: string; invite: Invite; meat?: boolean } | null>(() => {
    const w = q.get('w')
    return w
      ? {
          design: w,
          invite: sampleFor(
            WORLDS.find((m) => m.id === w),
            l,
            (q.get('k') as Kind) || undefined,
          ),
        }
      : null
  })
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === parent && e.data?.invite) set(e.data)
    }
    addEventListener('message', on)
    parent.postMessage({ frame: 'ready' }, location.origin)
    const stop = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a')
      if (a && !a.getAttribute('href')?.startsWith('#')) e.preventDefault()
    }
    addEventListener('click', stop, true)
    return () => {
      removeEventListener('message', on)
      removeEventListener('click', stop, true)
    }
  }, [])
  useEffect(() => {
    if (s) {
      document.documentElement.lang = s.invite.lang
      parent.postMessage({ frame: 'drawn', design: s.design }, location.origin)
    }
  }, [s?.design])
  const key = s
    ? JSON.stringify([s.invite.fns.map((f) => [f.id, f.name, f.date, f.time, f.off]), s.invite.lang, s.meat])
    : ''
  const Form = useMemo(
    () =>
      ({ look }: { look: RsvpLook }) => (
        <RsvpForm
          look={look}
          seen={{ design: '', invite: s!.invite, meat: !!s!.meat, over: [], open: true, news: [], reply: null }}
          send={async (a) => ({ ...a, asks: 0 })}
        />
      ),
    [key],
  )
  return s ? (
    <>
      <World
        key={s.design}
        id={s.design}
        invite={s.invite}
        form={Form}
        still={q.has('still')}
        wait={
          <div className="g-wait">
            <i />
          </div>
        }
      />
      {q.get('w') && !q.has('bare') && (
        <p className="g-foot" style={{ margin: 0, color: '#cfc7d8' }}>
          {W[l].demo}
        </p>
      )}
    </>
  ) : (
    <div className="g-wait">
      <i />
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<Frame />)
