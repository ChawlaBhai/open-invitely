import '@/fonts/noto-naskh-arabic.css'
import '@/fonts/aref-ruqaa.css'
import '@/fonts/alegreya-sans.css'
import '@/fonts/tiro-devanagari-hindi.css'
import '@/fonts/mukta.css'
import { type CSSProperties } from 'react'
import { read, Reveal, Rsvp, useCountdown, useScrub, useStill, type FnView, type WorldProps, wordFit } from '../kit'
import { Day, Facts, FACTS_CSS, letters, range, Seen, type R } from '../_shared/sections'
import { arch, Lantern, Night, Wall, type Shape } from './arches'
import { Girih, type Net } from './girih'

interface Hall {
  net: Net
  shape: Shape
  wall: [string, string, string]
  line: string
  bg: string
  in1: string
  in2: string
  ink: string
  beads: [string, string]
}
const HALLS: Record<string, Hall> = {
  mehendi: {
    net: 'six',
    shape: 'keel',
    wall: ['#2f7a3f', '#174a2a', '#4c9a4a'],
    line: '#f6e7b4',
    bg: '#123a22',
    in1: '#fbf6dc',
    in2: '#dfe9b8',
    ink: '#16351f',
    beads: ['#f08a1f', '#c4431f'],
  },
  nikah: {
    net: 'twelve',
    shape: 'foil',
    wall: ['#0f6a55', '#0a3f37', '#1a8a70'],
    line: '#f7f0dc',
    bg: '#093630',
    in1: '#fffdf6',
    in2: '#efe7d3',
    ink: '#0b3a33',
    beads: ['#fffaf0', '#d6456b'],
  },
  walima: {
    net: 'eight',
    shape: 'ogee',
    wall: ['#1c4a7a', '#0f2a4d', '#3a74a8'],
    line: '#f3d48a',
    bg: '#0c2240',
    in1: '#fff6df',
    in2: '#f3dcaa',
    ink: '#1a2a47',
    beads: ['#fffaf0', '#e2b04a'],
  },
}
const REST: Hall[] = [
  {
    net: 'eight',
    shape: 'round',
    wall: ['#7a2f5a', '#451a38', '#a5507f'],
    line: '#ffe3c4',
    bg: '#36132c',
    in1: '#fff4ee',
    in2: '#f6d9d0',
    ink: '#43142f',
    beads: ['#fffaf0', '#d6456b'],
  },
  HALLS.nikah,
  HALLS.walima,
  HALLS.mehendi,
]
const hall = (k: string, i: number): Hall =>
  HALLS[k] ??
  (['wedding', 'ceremony', 'pheras', 'engagement'].includes(k)
    ? HALLS.nikah
    : ['reception', 'dinner', 'lunch'].includes(k)
      ? HALLS.walima
      : k === 'haldi'
        ? {
            ...HALLS.mehendi,
            net: 'eight',
            shape: 'round',
            wall: ['#c98a1a', '#7d4d0c', '#e8b03a'],
            bg: '#5a3608',
            in1: '#fffbe6',
            in2: '#ffe9a0',
            ink: '#4a2a06',
            beads: ['#ffc42e', '#f08a1f'],
          }
        : REST[i % 4])

function Door({ f, r, i }: { f: FnView; r: R; i: number }) {
  const h = hall(f.kind, i),
    d = arch(h.shape, 200, 400, 0, 210, 1000, 5)
      .replace(/V1000/, 'V214')
      .replace(/M(\S+) 1000/, 'M$1 214'),
    b = arch(h.shape, 200, 372, 18, 210, 1000, 5)
      .replace(/V1000Z/, 'V214')
      .replace(/M(\S+) 1000/, 'M$1 214')
  return (
    <section
      className="hall"
      style={{ '--b0': h.beads[0], '--b1': h.beads[1], '--bg': h.bg, '--ink': h.ink, '--l': h.line } as CSSProperties}
    >
      <Girih
        kind={h.net}
        size={h.net === 'twelve' ? 34 : h.net === 'six' ? 52 : 48}
        line={h.line}
        fill={[h.wall[0], h.wall[1], h.wall[2]]}
        className="gir"
      />
      <Seen className="door" margin="0px 0px -28% 0px">
        <svg viewBox="-14 -20 428 230" className="head" aria-hidden="true">
          <defs>
            <linearGradient id={`nh${f.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={h.in2} />
              <stop offset="1" stopColor={h.in1} />
            </linearGradient>
          </defs>
          <path d={d} fill={`url(#nh${f.id})`} />
          <path d={d.slice(0, -1)} fill="none" stroke={h.line} strokeWidth="9" />
          <path
            d={b}
            fill="none"
            stroke="#0002"
            strokeWidth="13"
            strokeDasharray="0 12.5"
            strokeLinecap="round"
            transform="translate(0 2)"
          />
          <path
            d={b}
            fill="none"
            stroke={h.beads[0]}
            strokeWidth="11.5"
            strokeDasharray="0 12.5"
            strokeLinecap="round"
          />
          <path d={b} fill="none" stroke={h.beads[1]} strokeWidth="13" strokeDasharray="0 62.5" strokeLinecap="round" />
        </svg>
        <div className="body" style={{ background: h.in1 }}>
          <i className="gar" aria-hidden="true" />
          <i className="gar r" aria-hidden="true" />
          <div className="hangs" aria-hidden="true">
            <Lantern id={f.id} v={i} w={118} />
          </div>
          <div className="says">
            <h2 style={{ '--n': letters(f.title) } as CSSProperties}>{f.title}</h2>
            <p className="dt">
              <span>{f.when.weekday}</span>
              <b>
                <Day f={f} />
              </b>
              {f.was?.date && (
                <small>
                  {r.L.changed}, {r.L.was} <del>{f.was.date}</del>
                </small>
              )}
              {f.at && <span>{f.at}</span>}
              {f.was?.time && (
                <small>
                  {r.L.changed}, {r.L.was} <del>{f.was.time}</del>
                </small>
              )}
            </p>
            <Facts f={f} r={r} skip="day at" />
          </div>
        </div>
      </Seen>
      <i className="pool" aria-hidden="true" />
    </section>
  )
}

export default function Noor({ invite }: WorldProps) {
  const r = read(invite),
    still = useStill(),
    { L, l } = r,
    T = (en: string, hi: string) => (l === 'hi' ? hi : en),
    left = useCountdown(r.main),
    n = letters(r.a, r.b),
    deep = useScrub<HTMLElement>('pin')
  const far: [string, string, string] = ['#b9d3c4', '#5f9a8e', '#f4efdc'],
    mid: [string, string, string] = ['#0f5f52', '#0a3f3a', '#d9b56a'],
    near: [string, string, string] = ['#062a2b', '#031a1e', '#b08a43']
  return (
    <main className={`w-noor ${r.hi ? 'hi' : ''} ${still ? 'still' : ''}`} lang={l}>
      <style>{CSS}</style>
      <section className="deep" ref={deep}>
        <div className="scene" aria-hidden="true">
          <div className="ly l0">
            <Night id="a" />
          </div>
          {[false, true].map((w) => (
            <div key={+w} className={w ? 'wd' : 'tl'}>
              <div className="ly l1">
                <Wall
                  wide={w}
                  id={`f${+w}`}
                  shape="keel"
                  w={w ? 620 : 250}
                  top={w ? 120 : 190}
                  spring={w ? 330 : 330}
                  c={far}
                />
              </div>
              <div className="ly l2">
                <Wall
                  wide={w}
                  id={`m${+w}`}
                  shape="foil"
                  w={w ? 840 : 306}
                  top={w ? 66 : 128}
                  spring={w ? 360 : 330}
                  c={mid}
                  foils={6}
                />
              </div>
              <div className="ly l3">
                <Wall
                  wide={w}
                  id={`n${+w}`}
                  shape="foil"
                  w={w ? 1060 : 352}
                  top={w ? 22 : 76}
                  spring={w ? 400 : 330}
                  c={near}
                  foils={7}
                />
              </div>
            </div>
          ))}
          <div className="ly lamps">
            {range(4).map((i) => (
              <div key={i} className={`h h${i}`}>
                <Lantern id={`h${i}`} v={i} w={110} />
              </div>
            ))}
          </div>
        </div>
        <div className="names">
          {r.invocation && <p className="inv">{r.invocation}</p>}
          <h1 style={{ '--n': n } as CSSProperties}>
            <span>{r.a}</span>
            {r.b && (
              <>
                <em>{T('and', 'संग')}</em>
                <span>{r.b}</span>
              </>
            )}
          </h1>
          <p className="when">
            <span>{r.main.when.weekday}</span>
            <b>
              <Day f={r.main} />
            </b>
            {r.main.place && <span>{r.main.place}</span>}
          </p>
        </div>
        <div className="ask">
          <Reveal>
            <div className="pearl">
              {r.to && (
                <h2 style={wordFit(r.to, 0.55, 100, 9)}>
                  {L.dear} {r.to}
                </h2>
              )}
              <p className="say">{r.says || T(`${r.names} ${r.does}.`, `${r.names} ${r.does}।`)}</p>
              {r.hosts && (
                <p className="by">
                  {T('With prayers and love,', 'दुआओं और मोहब्बत के साथ')}
                  <br />
                  <b>{r.hosts}</b>
                </p>
              )}
            </div>
          </Reveal>
        </div>
      </section>
      {r.fns.map((f, i) => (
        <Door key={f.id} f={f} r={r} i={i} />
      ))}
      {(r.story.length > 0 || r.photos.length > 0) && (
        <section className="tale">
          {r.story.length > 0 && (
            <div className="sts">
              {r.story.map((s, i) => (
                <Reveal key={i} delay={i * 80}>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </Reveal>
              ))}
            </div>
          )}
          {r.photos.length > 0 && (
            <div className={`wins c${Math.min(3, r.photos.length)}`}>
              {r.photos.map((p, i) => (
                <Reveal key={p + i} delay={(i % 3) * 90} className="wn">
                  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
                    <clipPath id={`npc${i}`} clipPathUnits="objectBoundingBox">
                      <path
                        transform="scale(.0025 .00182)"
                        d={arch((['keel', 'foil', 'ogee', 'round'] as const)[i % 4], 200, 400, 0, 190, 550, 5)}
                      />
                    </clipPath>
                  </svg>
                  <div style={{ clipPath: `url(#npc${i})` }}>
                    <div style={{ clipPath: `url(#npc${i})` }}>
                      <img src={p} alt="" loading={still ? 'eager' : 'lazy'} />
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </section>
      )}
      <section className="reply">
        <Girih kind="eight" size={40} line="#e9d9ae" fill={['#0d5247', '#083a34', '#11695a']} className="gir" />
        <div className="card">
          <p className="left">
            {left ? (
              <>
                <b>{left.days}</b> {L.days} <b>{left.hours}</b> {L.hours} <b>{left.minutes}</b> {L.minutes}
              </>
            ) : (
              L.today
            )}
          </p>
          <h2>{L.reply}</h2>
          <Rsvp
            look={{
              accent: '#0E5A4A',
              onAccent: '#fffdf4',
              ink: '#0b3a33',
              paper: '#fffdf6',
              line: '#d8cba6',
              font: r.hi ? "'Mukta',sans-serif" : "'Alegreya Sans',sans-serif",
              radius: '14px',
            }}
          />
        </div>
      </section>
      <section className="water">
        <Night id="z" plain />
        <div className="up">
          <p className="nm" style={{ '--n': n } as CSSProperties}>
            <span>{r.a}</span>
            {r.b && (
              <span>
                {T('&', 'संग')} {r.b}
              </span>
            )}
          </p>
          <p className="fd">
            {r.main.when.long}
            {r.hashtag && (
              <>
                <br />#{r.hashtag}
              </>
            )}
          </p>
        </div>
        <div className="down" aria-hidden="true">
          <p className="nm" style={{ '--n': n } as CSSProperties}>
            <span>{r.a}</span>
            {r.b && (
              <span>
                {T('&', 'संग')} {r.b}
              </span>
            )}
          </p>
        </div>
      </section>
    </main>
  )
}

const CSS = (
  FACTS_CSS +
  `
&{background:#04161f;color:#fbf5e2;font:400 19px/1.5 'Alegreya Sans',sans-serif}&.hi{font-family:'Mukta',sans-serif;font-size:18px}
& p,& h1,& h2,& h3{margin:0;font-weight:400}& h1,& h2,& h3,& .dt b,& .when b,& .nm,& .left b{font-family:'Aref Ruqaa','Tiro Devanagari Hindi',serif}&.hi h1,&.hi h2,&.hi h3,&.hi .nm{font-family:'Tiro Devanagari Hindi','Aref Ruqaa',serif}
& section{position:relative}
& .tl{display:block}& .wd{display:none}
& .deep{min-height:148svh}&.still .deep{min-height:0}& .scene{position:sticky;top:0;height:100svh;margin-bottom:-100svh;overflow:hidden;contain:strict;width:100%}&.still .scene{position:absolute;height:800px;margin:0}
& .ly{position:absolute;inset:0;will-change:transform}& .ly>svg:not(.lan){position:absolute;inset:0;width:100%;height:100%;overflow:visible}
& .l0{transform:scale(calc(1 + var(--p,0)*.3));transform-origin:50% 56%}& .l1{transform:scale(calc(1 + var(--p,0)*1));transform-origin:50% 62%}& .l2{transform:scale(calc(1 + var(--p,0)*2.6));transform-origin:50% 62%}& .l3{transform:scale(calc(1 + var(--p,0)*6));transform-origin:50% 62%}&.still .ly{transform:none}
& .lamps{transform:scale(calc(1 + var(--p,0)*1.5));transform-origin:50% 62%}& .h{position:absolute;top:0;transform-origin:50% 0;animation:nr-sw 6s ease-in-out infinite alternate}& .h svg{display:block}& .h0{left:7%}& .h1{right:6%;animation-delay:-2s;top:-30px}& .h2,& .h3{display:none}@keyframes nr-sw{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
& .gl{animation:nr-gl 3s ease-in-out infinite alternate}@keyframes nr-gl{from{opacity:.75}}
& .names{position:relative;height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:16svh 26px 3svh;text-shadow:0 2px 14px #04202a,0 0 34px #04202a}&.still .names{height:800px}
& .names::before{content:'';position:absolute;inset:26% calc(50% - min(50%,330px)) 4%;background:radial-gradient(50% 50% at 50% 50%,#04202ab8,#04202a80 50%,transparent);z-index:-1}& .names>*{position:relative}& .names{z-index:1}
& .inv{font-family:'Noto Naskh Arabic','Geeza Pro','Tiro Devanagari Hindi',serif;font-size:clamp(21px,6vw,31px);line-height:1.7;color:#fff3cf}
& h1{line-height:.9;font-size:min(calc(72vw/(var(--n)*.56)),17svh,150px);color:#fffaea}&.hi h1{line-height:1.35;font-size:min(calc(68vw/(var(--n)*.6)),13svh)}& h1 span{display:block}& h1 em{display:block;font:400 24px/1.5 'Aref Ruqaa','Tiro Devanagari Hindi';color:#f3d48a}
& .when{font-size:20px;line-height:1.35;display:flex;flex-direction:column;margin-top:10px}& .when b{font-weight:400;font-size:clamp(33px,8.6vw,46px);line-height:1.2;color:#f8dc98}
& .ask{position:relative;z-index:2;padding:2svh 18px 9svh;display:grid;grid-template-columns:minmax(0,1fr);place-items:center}& .pearl{background:radial-gradient(120% 90% at 30% 0,#fffef8,#efe8d6 60%,#dcebe0);color:#0b3a33;max-width:560px;padding:44px 28px 40px;text-align:center;border-radius:28px;box-shadow:0 0 0 6px #04202a55,0 0 0 8px #e8c67c,0 0 90px #fff3c944}& .pearl h2{font-size:clamp(33px,9vw,50px);line-height:1.18;margin-bottom:12px}& .say{font-size:23px;line-height:1.45}& .by{margin-top:20px!important}& .by b{font-size:22px}
& .hall{background:var(--bg);padding:66px 20px 120px;overflow:clip}& .gir{position:absolute;inset:0}
& .hall::before,& .reply::before{content:'';position:absolute;inset:0;z-index:1;background:radial-gradient(90% 60% at 50% 46%,#0000 40%,#0009),linear-gradient(#0008,#0000 18% 84%,#0009);pointer-events:none}
& .door{position:relative;z-index:2;width:min(100%,430px);margin:0 auto;color:var(--ink);filter:drop-shadow(0 0 34px #ffdf9a77)}
& .head{display:block;width:107%;margin:0 -3.5% -2px}& .body{position:relative;padding:0 26px 40px;text-align:center;border-inline:7px solid var(--l);margin:0 -1px;box-shadow:inset 0 -90px 70px -50px #ffcf7a55}& .body::after{content:'';position:absolute;left:-16px;right:-16px;bottom:-20px;height:20px;background:linear-gradient(var(--l),#8a7342);border-radius:3px}
& .gar{position:absolute;top:0;bottom:46px;left:0;width:20px;background:radial-gradient(circle at 50% 6px,var(--b1) 5.6px,#0000 6.4px) 0 0/20px 62.5px,radial-gradient(circle at 50% 6px,var(--b0) 5px,#0002 5.6px,#0000 6.6px) 0 0/20px 12.5px}& .gar.r{left:auto;right:0}& .gar::after{content:'';position:absolute;left:1px;bottom:-18px;width:18px;height:22px;background:var(--b1);border-radius:50% 50% 50% 50%/30% 30% 70% 70%}
& .hangs{position:absolute;left:50%;top:-186px;translate:-50% 0;transform-origin:50% 0;animation:nr-sw 5s ease-in-out infinite alternate}& .hangs .lan{display:block}& .says{padding-top:44px;position:relative}
& .head,& .body{transition:opacity 1.3s}& .door:not(.on) .head,& .door:not(.on) .body{opacity:.25}
& .pool{position:absolute;z-index:1;left:50%;bottom:20px;width:min(130vw,900px);height:150px;translate:-50% 0;background:radial-gradient(closest-side,#ffe0a099,transparent)}
& .door h2{font-size:min(calc(290px/(var(--n)*.58)),calc(68vw/(var(--n)*.6)),76px);line-height:1.15}&.hi .door h2{line-height:1.4}
& .dt{display:flex;flex-direction:column;font-size:21px;line-height:1.35}& .dt b{font-weight:400;font-size:38px;line-height:1.25}& .dt small{font-size:16px}& .dt::after,& .sts h3::after{content:'';height:14px;width:150px;margin:12px auto 0;background:conic-gradient(from 45deg at 50% 50%,currentColor 0 0);clip-path:polygon(0 48%,38% 48%,44% 0,50% 40%,56% 0,62% 48%,100% 48%,100% 52%,62% 52%,56% 100%,50% 60%,44% 100%,38% 52%,0 52%)}
& .fx-place{font-size:24px;line-height:1.25}& .fx-addr,& .fx-dress,& .fx-note{font-size:19px}& .fx-go{justify-content:center}& .fx-go a{background:var(--ink);color:#fffdf4;border:0;border-radius:12px;font-size:18px;font-weight:500;flex:1 1 135px;padding:0 8px;white-space:nowrap}
& .tale{background:linear-gradient(#f4eedd,#dcebe0);color:#0b3a33;padding:90px 20px 100px}& .sts{display:grid;gap:50px;max-width:1080px;margin:0 auto 70px;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));text-align:center}& .sts h3{font-size:36px;line-height:1.2}& .sts h3::after{display:block;margin:8px auto 12px;color:#b08a43}& .sts p{font-size:20px}
& .wins{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;max-width:1080px;margin:0 auto}& .wins.c1{grid-template-columns:minmax(0,420px);justify-content:center}& .wn>div{background:#b08a43;padding:7px 7px 0;aspect-ratio:400/550}& .wn>div>div{height:100%}& .wn img{width:100%;height:100%;object-fit:cover;display:block}& .wn{border-bottom:9px solid #b08a43}
& .reply{padding:110px 16px;background:#083a34;overflow:clip}& .card{position:relative;z-index:2;max-width:520px;margin:0 auto;background:#f6f0df;color:#0b3a33;text-align:center;padding:40px 14px 26px;border-radius:26px;box-shadow:0 0 0 3px #083a34,0 0 0 7px #e8c67c,0 0 80px #ffe0a066}& .left{font-size:19px}& .left b{font-weight:400;font-size:35px;margin-left:5px}& .card h2{font-size:clamp(38px,10vw,56px);line-height:1.2;margin:4px 0 18px}
& .water{height:min(92svh,760px);overflow:clip;text-align:center}&.still .water{height:900px}& .water .night{position:absolute;inset:0;width:100%;height:100%}& .up{position:absolute;left:0;right:0;bottom:29.2%;padding:0 12px;text-shadow:0 0 26px #04202a,0 2px 8px #04202a}& .up .fd{position:absolute;left:0;right:0;top:calc(100% + min(15svh,130px) + 8px);font-size:21px;line-height:1.5}&.still .up .fd{top:calc(100% + 170px)}
& .nm{font-size:min(calc(84vw/(var(--n)*.56)),13.5svh,120px);line-height:1.02;color:#fffaea}& .nm span{display:block}&.hi .nm{line-height:1.3;font-size:min(calc(62vw/(var(--n)*.6)),10.5svh,90px)}
& .down{position:absolute;left:0;right:0;top:71.2%;padding:0 12px;transform:scaleY(-.5);transform-origin:50% 0;opacity:.42}& .down .nm{-webkit-mask:linear-gradient(transparent 5%,#000);mask:linear-gradient(transparent 5%,#000);position:absolute;left:12px;right:12px;bottom:0;animation:nr-wv 4s ease-in-out infinite alternate}@keyframes nr-wv{from{transform:skewX(-1.6deg)}to{transform:skewX(1.6deg) scaleY(1.04)}}
@media(min-width:700px) and (min-aspect-ratio:1/1){& .tl{display:none}& .scene .wd,& .wall.wd{display:block}& .h0{left:16%}& .h1{right:16%}& .h2,& .h3{display:block}& .h2{left:27%;top:-90px}& .h3{right:27%;top:-100px;animation-delay:-3s}& h1{font-size:min(calc(42vw/(var(--n)*.56)),17svh,150px)}}
@media(min-width:820px){& .hall{padding:70px 40px 110px}& .door{width:580px}& .head{width:105%;margin:0 -2.5% -2px}& .body{padding:0 60px 54px}& .hangs{top:-250px}& .hangs .lan{width:140px!important}& .says{padding-top:6px}& .door h2{font-size:min(calc(470px/(var(--n)*.52)),96px)}& .dt b{font-size:50px}& .wins:not(.c1){grid-template-columns:repeat(3,1fr);gap:30px}& .wins.c2{grid-template-columns:repeat(2,minmax(0,340px));justify-content:center}& .tale{padding:120px 40px}}
@media(prefers-reduced-motion:reduce){& *{animation:none!important}}&.still *{animation:none!important;transition:none!important}
& .names .when{position:relative;isolation:isolate;margin-top:18px}@media(max-width:699px){& .names .when{max-width:68vw}}& .when::before{content:'';position:absolute;inset:-8px -26px -20px;z-index:-1;border-radius:60px;background:#04202a;opacity:.86;-webkit-mask:linear-gradient(90deg,#0000,#000 17% 83%,#0000),linear-gradient(#0000,#000 20% 80%,#0000);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,#0000,#000 17% 83%,#0000),linear-gradient(#0000,#000 20% 80%,#0000);mask-composite:intersect}
& .names{padding-top:20svh}&.hi .names{padding-top:22svh}& .names h1{font-size:min(calc(72vw/(var(--n)*.56)),14.5svh,150px)}&.hi .names h1{line-height:1.2;font-size:min(calc(68vw/(var(--n)*.6)),11.5svh)}& .names .when{margin-top:30px}&.hi .names .when{margin-top:18px}
`
)
  .replaceAll('&', '.w-noor')
  .replace(/(^|\})\.fx/g, '$1.w-noor .fx')
