import '@/fonts/bodoni-moda.css'
import '@/fonts/martel.css'
import '@/fonts/jost.css'
import { useRef, type CSSProperties } from 'react'
import { read, Reveal, Rsvp, useCountdown, useScrub, useStill, type FnView, type WorldProps } from '../kit'
import { Facts, FACTS_CSS, letters, range, type R } from '../_shared/sections'
import { Shade } from './shadows'

/** letters that lie dark in the stone until the light reaches them */
const Gilt = ({ children, className = '', style }: { children: string; className?: string; style?: CSSProperties }) => {
  const ref = useScrub<HTMLSpanElement>('pass')
  return (
    <span ref={ref} className={`gilt ${className}`} style={style}>
      {children}
    </span>
  )
}

function Rite({ f, r, i }: { f: FnView; r: R; i: number }) {
  const ref = useScrub<HTMLElement>('pass')
  return (
    <article ref={ref} className={`rite ${i % 2 ? 'odd' : ''}`}>
      <i className="lit" aria-hidden="true" />
      <Shade kind={f.kind} id={f.id} />
      <Gilt className="num">{String(f.when.d)}</Gilt>
      <div className="txt">
        <Reveal time={1300}>
          <p className="mo">{f.when.month}</p>
          <h3 style={{ '--n': letters(f.title) } as CSSProperties}>{f.title}</h3>
        </Reveal>
        <Reveal time={1300} delay={140}>
          <p className="wd">
            {f.when.weekday}
            {f.at && (
              <>
                , <span style={{ whiteSpace: 'nowrap' }}>{f.at}</span>
              </>
            )}
          </p>
          {f.was?.date && (
            <p className="wd">
              {r.L.changed}, {r.L.was} <del>{f.was.date}</del>
            </p>
          )}
          {f.was?.time && (
            <p>
              {r.L.changed}, {r.L.was} <del>{f.was.time}</del>
            </p>
          )}
          <Facts f={f} r={r} skip="day at" />
        </Reveal>
      </div>
    </article>
  )
}

export default function QuietLuxury({ invite }: WorldProps) {
  const r = read(invite),
    still = useStill(),
    { L, l } = r,
    T = (en: string, hi: string) => (l === 'hi' ? hi : en),
    left = useCountdown(r.main),
    a = useRef<HTMLDivElement>(null),
    b = useRef<HTMLDivElement>(null),
    dusk = useRef<HTMLDivElement>(null),
    amber = useRef<HTMLDivElement>(null)
  /* one sun, two windows: each patch of light crosses the wall in about two screens of scrolling, the second follows the first */
  const root = useScrub<HTMLElement>('pin', (p) => {
    const el = root.current
    if (!el) return
    const s = (p * (el.scrollHeight - innerHeight)) / innerHeight
    ;[a, b].forEach((w, i) => {
      const t = ((((s + 0.82) / 2.5 + i * 0.5) % 1) + 1) % 1
      if (w.current)
        w.current.style.transform = `translate3d(${(-150 + t * 270).toFixed(2)}vmax,${(-14 + t * 16).toFixed(2)}vmax,0) skewX(${(-26 + t * 34).toFixed(2)}deg)`
    })
    if (amber.current) amber.current.style.opacity = String(Math.max(0, Math.min(1, (p - 0.35) * 2.2)) * 0.62)
    if (dusk.current) dusk.current.style.opacity = String(Math.max(0, Math.min(1, (p - 0.95) * 20)))
  })
  const n = letters(r.a, r.b)
  return (
    <main ref={root} className={`w-quiet-luxury ${r.hi ? 'hi' : ''} ${still ? 'still' : ''}`} lang={l}>
      <style>{CSS}</style>
      {!still && (
        <div className="room" aria-hidden="true">
          <div className="amber" ref={amber} />
          {[a, b].map((x, i) => (
            <div key={i} className="win" ref={x}>
              {range(6).map((k) => (
                <i key={k} />
              ))}
              <Shade kind="branch" id={`w${i}`} />
            </div>
          ))}
          <div className="dusk" ref={dusk} />
        </div>
      )}
      <section className="hero">
        <i className="lit" aria-hidden="true" />
        {r.invocation && <p className="inv">{r.invocation}</p>}
        <h1 style={{ '--n': n } as CSSProperties}>
          <Gilt className="na">{r.a}</Gilt>
          {r.b && (
            <>
              <Gilt className="am">{T('&', 'संग')}</Gilt>
              <Gilt className="nb">{r.b}</Gilt>
            </>
          )}
        </h1>
        <p className="when">
          <span>{r.main.when.weekday}</span>
          <b>
            {r.main.when.d} {r.main.when.month}
          </b>
          {r.main.place && <span>{r.main.place}</span>}
        </p>
      </section>
      <section className="word">
        <Reveal time={1500}>
          {r.to && (
            <p className="to">
              {L.dear} {r.to},
            </p>
          )}
          <p className="say">{r.says || T(`${r.names} ${r.does}.`, `${r.names} ${r.does}।`)}</p>
          {r.hosts && <p className="by">{r.hosts}</p>}
        </Reveal>
      </section>
      <section className="rites">
        {r.fns.map((f, i) => (
          <Rite key={f.id} f={f} r={r} i={i} />
        ))}
      </section>
      {r.story.length > 0 && (
        <section className="story">
          {r.story.map((s, i) => (
            <Reveal key={i} time={1400} className="para">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </section>
      )}
      {r.photos.length > 0 && (
        <section className="pics">
          {r.photos.map((p, i) => (
            <Reveal key={p + i} time={1500} kind="clip" className={`ph p${i % 6}`}>
              <img src={p} alt="" loading={still ? 'eager' : 'lazy'} />
            </Reveal>
          ))}
        </section>
      )}
      <section className="reply">
        <i className="lit" aria-hidden="true" />
        {left ? (
          <p className="left">
            <Gilt className="big">{String(left.days)}</Gilt>
            <span>
              {L.days} {L.togo}
            </span>
          </p>
        ) : (
          <p className="say">{L.today}</p>
        )}
        <h2>{L.reply}</h2>
        <Rsvp
          look={{
            accent: '#1d1b18',
            onAccent: '#fffdf8',
            ink: '#1d1b18',
            paper: '#fdfbf7',
            line: '#cfc7b8',
            font: r.hi ? "'Martel',serif" : "'Jost',sans-serif",
            radius: '0px',
          }}
        />
      </section>
      <section className="night">
        <div className="halo" aria-hidden="true" />
        <svg className="candle" viewBox="0 0 120 420" aria-hidden="true">
          <defs>
            <linearGradient id="qlc" x2="1">
              <stop offset="0" stopColor="#8d7c66" />
              <stop offset=".4" stopColor="#fff3dc" />
              <stop offset="1" stopColor="#7a6a57" />
            </linearGradient>
            <linearGradient id="qlw" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffdf9d" stopOpacity=".95" />
              <stop offset=".35" stopColor="#ffdf9d" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g className="flame">
            <path d="M60 26C84 66 86 92 60 104C34 92 36 66 60 26Z" fill="#ffb347" />
            <path d="M60 52C74 76 74 94 60 101C46 94 46 76 60 52Z" fill="#fff6d8" />
          </g>
          <path d="M60 96V122" stroke="#2a211a" strokeWidth="3" />
          <path d="M48 120C50 114 70 114 72 120V400H48Z" fill="url(#qlc)" />
          <path d="M48 120C50 114 70 114 72 120V400H48Z" fill="url(#qlw)" />
          <ellipse cx="60" cy="402" rx="52" ry="9" fill="#a07a37" />
          <ellipse cx="60" cy="399" rx="46" ry="6" fill="#d8b36a" />
        </svg>
        <p className="fin" style={{ '--n': n } as CSSProperties}>
          <span>{r.a}</span>
          {r.b && (
            <span>
              {T('&', 'संग')} {r.b}
            </span>
          )}
        </p>
        <p className="fd">{r.main.when.long}</p>
        {r.hashtag && <p className="fh">#{r.hashtag}</p>}
      </section>
    </main>
  )
}

const veins = (seed: number, f: string, tab: string, col: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1400"><filter id="m" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="5" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${col.split(' ')[0]} 0 0 0 0 ${col.split(' ')[1]} 0 0 0 0 ${col.split(' ')[2]} 1 0 0 0 0"/><feComponentTransfer><feFuncA type="table" tableValues="${tab}"/></feComponentTransfer></filter><rect width="900" height="1400" filter="url(#m)"/></svg>`)}")`
const GOLD = '#1d1b18 0 34%,#8a6420 40%,#d9a441 46%,#efcd78 50%,#c58f2f 54%,#7a5616 61%,#1d1b18 67%'
const CSS = (
  FACTS_CSS +
  `
&{position:relative;color:#1d1b18;font:400 18px/1.6 'Jost',sans-serif;background:${veins(8, '.0022 .0046', '0 0 0 0 0 0 0 .1 .5 .1 0 0 0 0 0 0', '.42 .41 .42')} 0 0/900px 1400px,#d3cec6;overflow:clip}
&::before{content:'';position:absolute;inset:0;background:${veins(21, '.004 .009', '0 0 0 0 0 .02 .12 .26 .12 .02 0 0 0 0', '.45 .42 .38')} 0 0/900px 1400px}
&.hi{font-family:'Martel',serif;line-height:1.75}
& p,& h1,& h2,& h3{margin:0;font-weight:400}& section{position:relative;z-index:1}
& .room{position:sticky;top:0;height:100svh;margin-bottom:-100svh;overflow:hidden;z-index:0;contain:strict;width:100%}
& .win{position:absolute;left:50%;top:0;width:78vmax;height:118vmax;display:grid;grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(3,1fr);gap:2.6vmax;will-change:transform}
& .win>i{background:linear-gradient(115deg,#fffef9f2,#fffaf0e0);box-shadow:0 0 14px 7px #fffdf6b0}
& .win .shade{position:absolute;left:-6%;top:8%;width:112%;opacity:.2;animation:ql-sway 9s ease-in-out infinite alternate;transform-origin:0 0}@keyframes ql-sway{from{transform:rotate(-2.4deg)}to{transform:rotate(2.6deg) translateY(1%)}}
& .amber,& .dusk{position:absolute;inset:0;opacity:0;background:linear-gradient(160deg,#ffcf8c66,#e8935033)}& .dusk{background:#17161a}
& .gilt{display:block;color:#1d1b18;background:linear-gradient(105deg,${GOLD}) calc(118% - var(--p,.5)*136%) 0/330% 100% no-repeat #1d1b18;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
& h1,& .num,& .big,& h2,& h3,& .say,& .fin{font-family:'Bodoni Moda','Martel',serif;font-optical-sizing:auto;font-weight:400}&.hi h1,&.hi h2,&.hi h3,&.hi .say,&.hi .fin{font-family:'Martel',serif;font-weight:200}
& .hero{min-height:100svh;display:flex;flex-direction:column;padding:max(28px,4svh) 22px 34px}&.still .hero{min-height:800px}
& .inv{text-align:center;font-family:'Martel','Geeza Pro',serif;font-size:17px}
& h1{flex:1;display:flex;flex-direction:column;justify-content:center;line-height:.86;font-size:min(calc(87vw/(var(--n)*.525)),47svh)}&.hi h1{line-height:1.45;font-size:min(calc(80vw/(var(--n)*.64)),26svh)}
& h1 .gilt{padding:.08em .06em .16em;margin:-.02em -.06em}& h1 .nb{align-self:flex-end}& h1 .na{align-self:flex-start}& h1 .am{font-style:italic;font-size:.5em;align-self:center;line-height:1}&.hi h1 .am{font-size:.3em;font-style:normal;line-height:1.4}
& .when{display:flex;flex-direction:column;border-top:1px solid #1d1b18;padding-top:16px;font-size:18px;line-height:1.45}& .when b{font:400 32px/1.2 'Bodoni Moda','Martel',serif;white-space:nowrap}
& .word{padding:24svh 22px;max-width:900px;margin:0 auto}&.still .word{padding:120px 22px}& .to{font-size:20px;margin-bottom:18px!important}& .say{font-size:clamp(32px,8.4vw,68px);line-height:1.18}&.hi .say{line-height:1.6;font-size:clamp(27px,6.6vw,52px)}& .by{margin-top:30px!important;font-size:18px}& .by::before{content:'';display:block;width:64px;border-top:1px solid;margin-bottom:14px}
& .rite{position:relative;min-height:112svh;padding:8svh 22px 9svh;display:flex;flex-direction:column;justify-content:flex-end;overflow:clip}&.still .rite{min-height:820px}
& .rite>.shade{position:absolute;top:-2%;right:-24%;width:min(118vw,860px);opacity:.26;-webkit-mask:linear-gradient(transparent 3%,#000 22%);mask:linear-gradient(transparent 3%,#000 22%);transform:translate3d(calc((var(--p,.5) - .5)*-16vw),0,0) skewX(calc((var(--p,.5) - .5)*-26deg));transform-origin:50% 0}& .odd>.shade{right:auto;left:-20%}
& .num{font-size:min(82vw,78svh);line-height:.76;letter-spacing:-.06em;padding:.06em .1em .1em 0;margin-left:-.05em;align-self:flex-start}& .odd .num{align-self:flex-end}&.still .num{font-size:min(82vw,560px)}
& .txt{position:relative;border-top:1px solid #1d1b18;padding-top:16px;margin-top:22px}& .mo{font-size:20px}& h3{font-size:min(calc(86vw/(var(--n,8)*.52)),76px);line-height:1.02;margin:2px 0 12px!important}&.hi h3{line-height:1.5}& .wd{font-size:20px}
& .fx-place{font-weight:500;font-size:20px}& .fx-addr,& .fx-dress,& .fx-note{font-size:17px}& .fx-go a{border-radius:0;border-width:1px;font-size:17px;padding:0 20px;background:#fdfbf799}& .fx-no{transform:none;border-width:1px;font-weight:400}
& .story{padding:14svh 22px 4svh;display:grid;grid-template-columns:minmax(0,1fr);gap:14svh;max-width:1200px;margin:0 auto}&.still .story{padding:100px 22px;gap:70px}& .para h3{font-size:clamp(36px,9vw,60px)}& .para p{font-size:20px;max-width:30em}
& .pics{padding:14svh 0;display:grid;grid-template-columns:repeat(6,1fr);gap:22px;align-items:center}&.still .pics{padding:80px 0}& .ph img{width:100%;height:100%;object-fit:cover;display:block}& .ph{box-shadow:0 30px 40px -28px #0007}& .p0{grid-column:1/6;aspect-ratio:4/5}& .p1{grid-column:3/7;aspect-ratio:4/3}& .p2{grid-column:2/6;aspect-ratio:1}& .p3{grid-column:1/7;aspect-ratio:5/4}& .p4{grid-column:1/5;aspect-ratio:3/4}& .p5{grid-column:3/7;aspect-ratio:4/5}
& .reply{padding:16svh 16px 14svh;text-align:center}&.still .reply{padding:110px 16px}& .left{display:flex;flex-direction:column;align-items:center;font-size:20px;margin-bottom:12svh!important}& .big{font-size:min(56vw,360px);line-height:.86;padding:.05em .1em}& h2{font-size:clamp(40px,11vw,76px);line-height:1.08;margin-bottom:28px!important}&.hi h2{line-height:1.5}
& .night{min-height:80svh;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:60px 20px 54px;text-align:center;color:#fbeccb;background:linear-gradient(#17161a00,#17161a 24%)}&.still .night{min-height:820px;background:#17161a}
& .halo{position:absolute;left:50%;top:32%;width:min(130vw,900px);aspect-ratio:1;translate:-50% -50%;background:radial-gradient(#ffc46a66,#ff9d3a22 34%,transparent 66%);animation:ql-breathe 3.4s ease-in-out infinite alternate}@keyframes ql-breathe{to{transform:scale(1.06);opacity:.86}}
& .candle{position:relative;height:44svh;flex:none;margin-bottom:28px}&.still .candle{height:340px}& .flame{transform-origin:60px 104px;animation:ql-fl 2.3s ease-in-out infinite alternate}@keyframes ql-fl{0%{transform:scale(1) rotate(-1.5deg)}40%{transform:scale(.96,1.07) rotate(1deg)}100%{transform:scale(1.03,.95) rotate(2deg)}}
& .fin{position:relative;font-size:min(calc(84vw/(var(--n)*.56)),150px);line-height:.98}& .fin span{display:block}&.hi .fin{line-height:1.45;font-size:min(calc(60vw/(var(--n)*.56)),120px)}& .fd{position:relative;font-size:20px;margin-top:20px!important}& .fh{position:relative;font-size:18px}
& .lit{display:none}&.still .lit{display:block;position:absolute;left:18%;top:0;width:46%;height:100%;background:linear-gradient(115deg,#fffef9d9,#fffaf0a0);transform:skewX(-16deg);box-shadow:0 0 16px 8px #fffdf6a0}
&.still .rite>*:not(.lit):not(.shade),&.still .hero>*:not(.lit),&.still .reply>*:not(.lit){position:relative}
@media(min-width:760px){& .hero{padding:40px 5vw}& .when{flex-direction:row;justify-content:space-between;align-items:baseline}& h1{font-size:min(calc(64vw/(var(--n)*.5)),35.5svh)}& h1 .am{align-self:flex-start;margin-left:46%;margin-top:-.4em;margin-bottom:-.5em}& .rite{flex-direction:row;align-items:flex-end;justify-content:space-between;gap:5vw;padding:8svh 5vw 12svh}& .odd{flex-direction:row-reverse}& .num,& .odd .num{font-size:min(52vw,96svh);align-self:flex-end}& .txt{width:min(38vw,430px);flex:none;margin:0}& h3{font-size:min(calc(36vw/(var(--n,8)*.52)),84px)}& .rite>.shade{width:min(76vw,1000px);right:0}& .odd>.shade{left:0}& .pics{gap:5vw;padding:14svh 5vw}& .story{grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:5vw;padding:14svh 5vw}&.still .num{font-size:min(50vw,560px)}& .p3{grid-column:2/7;aspect-ratio:16/9}& .p1{align-self:end}& .p0{grid-column:1/4}& .p1{grid-column:4/7}& .p2{grid-column:1/3}& .p3{grid-column:3/7}& .p4{grid-column:1/4}& .p5{grid-column:4/6}}
@media(prefers-reduced-motion:reduce){& *{animation:none!important}}&.still *{animation:none!important}
@media(min-width:760px) and (max-aspect-ratio:1/1){& .num,& .odd .num{font-size:40vw}& .rite{gap:3vw;min-height:80svh}& h3{font-size:min(calc(33vw/(var(--n,8)*.52)),84px)}}
`
)
  .replaceAll('&', '.w-quiet-luxury')
  .replace(/(^|\})\.fx/g, '$1.w-quiet-luxury .fx')
