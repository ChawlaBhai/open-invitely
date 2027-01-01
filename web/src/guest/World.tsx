import { Component, Suspense, useMemo, type ReactNode } from 'react'
import { WORLD } from '../templates'
import { Rsvp, RsvpContext, StillContext, read, type Invite, type RsvpLook } from '../templates/kit'
/** If a world cannot be fetched or breaks on an old phone, the invitation itself still stands. */
function Plain({ invite }: { invite: Invite }) {
  const r = read(invite)
  return (
    <main
      style={{
        maxWidth: 520,
        margin: '0 auto',
        padding: '48px 22px 80px',
        fontSize: 18,
        lineHeight: 1.5,
        color: '#fbf8f3',
        background: '#0d0a12',
        minHeight: '100svh',
      }}
    >
      {r.to && (
        <p>
          {r.L.dear} {r.to}
        </p>
      )}
      <h1 style={{ fontSize: 44, lineHeight: 1.1, fontWeight: 800, margin: '12px 0' }}>{r.names}</h1>
      <p>{r.does}</p>
      {r.says && <p>{r.says}</p>}
      {r.fns.map((f) => (
        <section key={f.id} style={{ padding: '20px 0', borderTop: '1px solid #ffffff30', marginTop: 20 }}>
          <h2 style={{ fontSize: 26, fontWeight: 700 }}>
            {f.title}
            {f.off && ` (${r.L.cancelled})`}
          </h2>
          <p>
            {f.when.weekday}, {f.when.long}
            {f.at && `, ${f.at}`}
          </p>
          <p>{[f.place, f.addr].filter(Boolean).join(', ')}</p>
          {f.dress && (
            <p>
              {r.L.dress}: {f.dress}
            </p>
          )}
          {f.note && <p>{f.note}</p>}
          {f.mapUrl && (
            <a style={{ display: 'inline-block', padding: '12px 0', textDecoration: 'underline' }} href={f.mapUrl}>
              {r.L.map}
            </a>
          )}
        </section>
      ))}
      <Rsvp look={{ accent: '#ffd93d', onAccent: '#1a1200', ink: '#fbf8f3', paper: '#17121f', line: '#ffffff30' }} />
    </main>
  )
}
class Guard extends Component<{ children: ReactNode; other: ReactNode; id: string }, { bad: string }> {
  state = { bad: '' }
  static getDerivedStateFromError() {
    return { bad: 'x' }
  }
  componentDidUpdate(p: { id: string }) {
    if (p.id !== this.props.id && this.state.bad) this.setState({ bad: '' })
  }
  render() {
    return this.state.bad ? this.props.other : this.props.children
  }
}
export function World({
  id,
  invite,
  form,
  still = false,
  wait = null,
}: {
  id: string
  invite: Invite
  form: (p: { look: RsvpLook }) => ReactNode
  still?: boolean
  wait?: ReactNode
}) {
  const C = useMemo(() => WORLD[id], [id])
  return (
    <StillContext.Provider value={still}>
      <RsvpContext.Provider value={form}>
        <Guard id={id} other={<Plain invite={invite} />}>
          <Suspense fallback={wait}>{C ? <C invite={invite} /> : <Plain invite={invite} />}</Suspense>
        </Guard>
      </RsvpContext.Provider>
    </StillContext.Provider>
  )
}
