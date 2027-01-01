import '@/fonts/poppins.css'
import '@/fonts/mukta.css'
import type { CSSProperties } from 'react'
import { breadth, cue, read, Reveal, Rsvp, useCountdown, useScrub, useStill, type WorldProps } from '../kit'
import { Facts, FACTS_CSS } from '../_shared/sections'

/**
 * The smallest world that is complete: morning turns into evening while you scroll.
 * Copy it with `npm run world:new -- my-world`, then replace the sky with your own idea. docs/WORLDS.md explains each step.
 */
export default function Starter({ invite }: WorldProps) {
  const r = read(invite), // every word and date of the invitation, ready to print in its language
    still = useStill(), // true while a picture or a PDF is made: show everything, move nothing
    sky = useScrub<HTMLElement>('pin'), // writes the scroll progress, 0 to 1, into the CSS variable --p
    left = useCountdown(r.main),
    size = { '--n': Math.max(5, breadth(r.a), breadth(r.b)) } as CSSProperties // long names get smaller letters

  return (
    <main ref={sky} className={`w-starter ${r.hi ? 'hi' : ''} ${still ? 'still' : ''}`} lang={r.l}>
      <style>{CSS}</style>

      {/* 1. the scene. Decoration only, so it is hidden from screen readers */}
      <div className="sky" aria-hidden="true">
        <i className="evening" />
        <i className="sun" />
        <svg viewBox="0 0 400 120" preserveAspectRatio="none">
          <path d="M0 70Q60 20 130 58T270 46T400 66V120H0z" />
        </svg>
      </div>

      {/* 2. who */}
      <header>
        {r.invocation && <p>{r.invocation}</p>}
        {r.to && <p className="to">{r.to}</p>}
        <h1 style={size}>
          {r.a}
          {r.b && (
            <>
              <small>{r.L.and}</small>
              {r.b}
            </>
          )}
        </h1>
        <p>{r.does}</p>
        <p className="cue" {...cue}>
          {r.L.scroll}
        </p>
      </header>

      {/* 3. when and where: one card for each function this guest is invited to */}
      {r.fns.map((f) => (
        <Reveal key={f.id} className="card">
          <h2>{f.title}</h2>
          <Facts f={f} r={r} />
        </Reveal>
      ))}

      {/* 4. what the host may have left out. With nothing there, nothing may look missing */}
      {r.story.map((s) => (
        <Reveal key={s.title + s.text} className="card">
          {s.title && <h2>{s.title}</h2>}
          <p>{s.text}</p>
        </Reveal>
      ))}
      {r.photos.length > 0 && (
        <div className="photos">
          {r.photos.map((src) => (
            <img key={src} src={src} alt="" loading="lazy" />
          ))}
        </div>
      )}

      {/* 5. the reply form comes from outside. A world only gives it a place and its colours */}
      <section className="reply">
        <h2>{r.L.reply}</h2>
        <Rsvp
          look={{
            accent: '#b3394f',
            onAccent: '#ffffff',
            ink: '#33202a',
            paper: '#fffaf3',
            line: '#33202a33',
            font: 'inherit',
          }}
        />
      </section>

      <footer>
        {left ? (
          <p>
            {left.days} {r.L.days} {r.L.togo}
          </p>
        ) : (
          <p>{r.L.today}</p>
        )}
        {r.hosts && (
          <p>
            {r.L.from} {r.hosts}
          </p>
        )}
      </footer>
    </main>
  )
}

/* One class in front of every rule, so that this world never touches the site or another world. */
const CSS = `${FACTS_CSS}
.w-starter{position:relative;min-height:100vh;color:#33202a;font:400 17px/1.55 'Poppins',sans-serif;text-align:center;overflow-x:clip}
.w-starter.hi{font-family:'Mukta',sans-serif;line-height:1.65}
.w-starter .sky{position:fixed;inset:0;overflow:hidden;background:linear-gradient(#bfe3f2,#fdeccf 70%)}
.w-starter .sky i{position:absolute}
.w-starter .evening{inset:0;background:linear-gradient(#5b3a73,#e0697a 60%,#ffb45c);opacity:calc(var(--p,0)*.92)}
.w-starter .sun{left:74%;top:9%;width:130px;height:130px;margin-left:-65px;border-radius:50%;background:#fff3c9;transform:translateY(calc(var(--p,0)*62vh))}
.w-starter .sky svg{position:absolute;left:0;bottom:0;width:100%;height:26vh;fill:#3f7a68}
.w-starter header{position:relative;min-height:100vh;display:grid;align-content:center;justify-items:center;gap:14px;padding:90px 22px 30vh}
.w-starter h1{font-size:clamp(26px,calc(122vw/var(--n)),150px);font-weight:700;line-height:1.08}
.w-starter.hi h1{line-height:1.35}
.w-starter h1 small{display:block;font-size:max(16px,.36em);font-weight:400}
.w-starter .to{font-size:20px;font-weight:600}
.w-starter .cue{min-height:44px;padding:10px 22px;border-radius:99px;background:#33202a;color:#fff;cursor:pointer}
.w-starter .card,.w-starter .reply,.w-starter footer{position:relative;width:min(560px,calc(100% - 32px));margin:0 auto 9vh;padding:34px 22px;border-radius:26px;background:#fffaf3;box-shadow:0 18px 50px #33202a26}
.w-starter h2{font-size:30px;font-weight:700;line-height:1.3;margin-bottom:12px}
.w-starter .fx-go{justify-content:center}
.w-starter .photos{position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;width:min(1000px,calc(100% - 32px));margin:0 auto 9vh}
.w-starter .photos img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:18px}
.w-starter footer{margin-bottom:0;border-radius:26px 26px 0 0}
.w-starter.still .sky{position:absolute}
.w-starter.still header{min-height:0;padding-bottom:80px}
.w-starter.still .cue{display:none}
`
