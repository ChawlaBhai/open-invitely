import { useEffect, useRef, useState } from 'react'
import '@/fonts/jost.css'
import '@/fonts/poppins.css'
import { read, Reveal, Rsvp, useCountdown, type FnView, type WorldProps } from '../kit'
import { base, Facts, fit, n1, Off, rng, Stage, Travel, useFlat, type R } from '../_shared/travel'

const NAVY = '#1b2050',
  CREAM = '#fff4dc'
/** ground, shade, light, ink */
const SKIN: Record<string, [string, string, string, string]> = {
  teal: ['#0b6b6c', '#085558', '#11807d', CREAM],
  gold: ['#f6b52b', '#ee9f1f', '#fbc85a', NAVY],
  red: ['#c23720', '#a92b18', '#cf4730', CREAM],
  pink: ['#f79ab2', '#f283a0', '#fbb3c4', NAVY],
  leaf: ['#9ccb74', '#86ba5e', '#b3d98f', NAVY],
  navy: ['#22307a', '#1a2563', '#2d3e92', CREAM],
  cream: ['#fff0d0', '#f8dfae', '#fff8e8', NAVY],
  plum: ['#6b3fa0', '#573088', '#7d51b1', CREAM],
}
const BY: Record<string, string> = {
    haldi: 'gold',
    mehendi: 'leaf',
    sangeet: 'pink',
    wedding: 'red',
    nikah: 'teal',
    reception: 'navy',
    party: 'pink',
    cake: 'gold',
    dinner: 'teal',
    lunch: 'leaf',
    cocktail: 'plum',
    roka: 'cream',
  },
  ROTA = ['pink', 'gold', 'teal', 'red', 'leaf', 'navy', 'plum', 'cream']

/** One huge planet, printed in three tones. n picks its weather. */
function Globe({ skin, n, ring }: { skin: string; n: number; ring?: boolean }) {
  const [g, s, l] = SKIN[skin],
    id = `tg${n}`,
    r = rng(n * 17 + 3)
  const wave = (y: number, a: number, k: number) => {
    let d = `M0 ${y}`
    for (let x = 0; x <= 200; x += 25) d += `Q${x + 12.5} ${n1(y + ((x / 25) % 2 ? a : -a) * k)} ${x + 25} ${y}`
    return d
  }
  return (
    <svg viewBox="-60 -30 320 260" className="t-globe" aria-hidden>
      <defs>
        <clipPath id={id}>
          <circle cx="100" cy="100" r="100" />
        </clipPath>
      </defs>
      {ring && <path d="M-46 142a152 40 -16 0 1 292-84" fill="none" stroke={l} strokeWidth="11" opacity=".9" />}
      <g clipPath={`url(#${id})`}>
        <rect width="200" height="200" fill={g} />
        {n % 4 === 0 &&
          [22, 52, 88, 128, 164].map((y, i) => (
            <path
              key={y}
              d={wave(y, 5, i % 2 ? 1 : -1)}
              fill="none"
              stroke={i % 2 ? s : l}
              strokeWidth={[9, 16, 7, 18, 10][i]}
            />
          ))}
        {n % 4 === 1 &&
          Array.from({ length: 22 }, (_, i) => {
            const a = r() * 6.28,
              q = 38 + r() * 60,
              z = 4 + r() * 11
            return (
              <g key={i}>
                <circle cx={n1(100 + Math.cos(a) * q)} cy={n1(100 + Math.sin(a) * q)} r={n1(z)} fill={s} />
                <circle
                  cx={n1(101.6 + Math.cos(a) * q)}
                  cy={n1(102 + Math.sin(a) * q)}
                  r={n1(z * 0.72)}
                  fill={l}
                  opacity=".7"
                />
              </g>
            )
          })}
        {n % 4 === 2 &&
          [0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M${-30 + i * 44} -5C${30 + i * 44} 60 ${-40 + i * 44} 130 ${10 + i * 44} 205`}
              fill="none"
              stroke={i % 2 ? s : l}
              strokeWidth={i % 2 ? 17 : 9}
            />
          ))}
        {n % 4 === 3 &&
          [
            [20, 40, 60],
            [150, 20, 46],
            [172, 120, 52],
            [40, 165, 58],
            [120, 190, 40],
          ].map(([x, y, z], i) => (
            <path
              key={i}
              d={`M${x - z / 2} ${y}q${z * 0.1} ${-z * 0.5} ${z * 0.55} ${-z * 0.36}t${z * 0.5} ${z * 0.3}t${-z * 0.3} ${z * 0.42}t${-z * 0.5} ${z * 0.1}z`}
              fill={i % 2 ? l : s}
            />
          ))}
        <path d="M200-10V210H60C150 190 190 140 178 70 172 30 150 5 120-10Z" fill="#1b2050" opacity=".1" />
        <path d="M8 118A96 96 0 0 1 70 12" fill="none" stroke={l} strokeWidth="4" strokeLinecap="round" />
      </g>
      {ring && (
        <path d="M246 58c10 14-54 56-128 78S-52 168-46 142" fill="none" stroke={l} strokeWidth="11" opacity=".9" />
      )}
    </svg>
  )
}
const crown = (n: number, a: number, b: number) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const t = (i / n) * Math.PI,
      r = i % 2 ? a : b
    return `${n1(Math.cos(t) * r)} ${n1(Math.sin(t) * r)}`
  }).join('L')
/** The sun and its first planets, drawn. Stands in until the real one is awake, and in a picture. */
function Drawn({ years, top }: { years: number; top?: boolean }) {
  const n = Math.min(60, years || 12),
    C = Object.values(SKIN)
  return (
    <svg viewBox="-500 -500 1000 1000" className="t-drawn" aria-hidden>
      <g>
        {top
          ? Array.from({ length: n }, (_, i) => {
              const q = 130 + (i / n) * 350,
                a = 1.15 + i * 0.66
              return (
                <g key={i}>
                  <circle r={n1(q)} fill="none" stroke={CREAM} opacity=".2" />
                  <circle
                    cx={n1(Math.cos(a) * q)}
                    cy={n1(Math.sin(a) * q)}
                    r={i === n - 1 ? 26 : 9 + ((i * 5) % 9)}
                    fill={C[(i * 3) % 8][0]}
                    stroke={CREAM}
                    strokeWidth="1.5"
                  />
                </g>
              )
            })
          : [
              [330, 60, -200, 22, 1],
              [420, -330, -120, 34, 3],
              [470, 370, 150, 26, 0],
            ].map(([q, x, y, z, c]) => (
              <g key={q}>
                <circle r={q} fill="none" stroke={NAVY} opacity=".3" strokeWidth="1.5" />
                <circle cx={x} cy={y - 80} r={z} fill={C[c][0]} />
              </g>
            ))}
        <g transform={top ? 'scale(.32)' : ''}>
          <path d={`M${crown(30, 250, 380)}Z`} fill="#ffcf5c" />
          <path d={`M${crown(22, 240, 330)}Z`} fill="#ff9a3c" />
          <path d={`M${crown(16, 210, 285)}Z`} fill="#f2632e" />
          <circle r="212" fill="#e2452b" />
          <circle r="168" fill="none" stroke="#f2632e" strokeWidth="20" />
          <circle r="112" fill="none" stroke="#f2632e" strokeWidth="20" />
          <circle r="58" fill="none" stroke="#ff9a3c" strokeWidth="20" />
        </g>
      </g>
    </svg>
  )
}
const CSS = `${base('w-trip')}
.w-trip{background:linear-gradient(#f8e8c8,#ffc894 34%,#f58a72 58%,#8a2f6b 80%,#171a4a 94%);color:${NAVY};font:500 17px/1.45 Jost,Poppins,sans-serif}
.w-trip.hi{font-family:Poppins,sans-serif}
.w-trip canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1s}.w-trip canvas.on{opacity:1}
.w-trip .sky0{position:absolute;inset:0;background:#f8e8c8}
.w-trip .t-drawn{position:absolute;left:50%;top:76%;width:max(118vw,118vh);max-width:1500px;transform:translate(-50%,-50%);aspect-ratio:1;overflow:visible}
.w-trip .c{position:relative;z-index:2}
.w-trip .hero{padding:max(7svh,57px) 22px 0;text-align:center;display:flex;flex-direction:column;align-items:center}
.w-trip .to{font-size:20px;font-weight:600}
.w-trip h1{font-weight:900;line-height:.86;letter-spacing:-.045em;text-transform:uppercase;margin:12px 0 14px;font-size:var(--n)}
.w-trip.hi h1{line-height:1.25;font-weight:700}
.w-trip h1 i{display:block;font:italic 600 max(.34em,22px)/1.3 Jost,Poppins;letter-spacing:0;text-transform:none}
.w-trip .laps{font-weight:700;font-size:clamp(21px,5.8vw,34px);line-height:1.15;max-width:15em;text-wrap:balance;background:#ffcf5c;border-radius:99px;padding:.32em .8em .38em}
.w-trip .on1{margin:auto 0 max(9svh,60px);background:${NAVY};color:${CREAM};border-radius:99px;padding:10px 20px;font-weight:600;font-size:17px;white-space:nowrap}
.w-trip .inv{font-size:17px;margin-bottom:8px}
.w-trip .dial{position:absolute;right:14px;bottom:calc(100lvh - 100svh + 18px);width:84px;height:84px;opacity:0;transition:opacity .5s}
.w-trip .dial text{font:800 30px Jost;fill:${NAVY}}
.w-trip .say{padding:16svh 24px 14svh;display:grid;place-items:center;text-align:center}
.w-trip .say>div{position:relative;max-width:560px;padding:44px 30px;background:${CREAM};border-radius:240px/190px}
.w-trip .say p{font-size:clamp(23px,6vw,32px);line-height:1.25;font-weight:700;text-wrap:balance}.w-trip .say small{display:block;font-size:17px;font-weight:500;margin-top:12px}
.w-trip .world{position:relative;margin:0 auto 22svh;padding:96px 20px;width:100%;max-width:560px;min-height:min(135vw,680px);display:grid;place-content:center;justify-items:center;text-align:center;color:var(--ink)}
.w-trip .t-globe{position:absolute;left:50%;top:50%;height:100%;min-height:min(135vw,680px);aspect-ratio:32/26;transform:translate(-50%,-50%) scale(1.3);overflow:visible;z-index:-1;animation:tsway 14s ease-in-out infinite alternate}
@keyframes tsway{from{rotate:-4deg}to{rotate:5deg}}
.w-trip .world h2{font-weight:900;font-size:min(68px,var(--t));line-height:.92;letter-spacing:-.035em;text-transform:uppercase;margin-bottom:14px}
.w-trip.hi .world h2{line-height:1.3;font-weight:700}
.w-trip .f-wd{font-weight:600;font-size:19px}.w-trip .f-dm{display:block;font-weight:800;font-size:clamp(34px,10vw,44px);line-height:1.08;letter-spacing:-.02em}
.w-trip .f-at{font-weight:700;font-size:24px;margin:4px 0 10px}
.w-trip .f-pl{font-weight:700;font-size:21px;line-height:1.2}.w-trip .f-spot{max-width:290px}.w-trip .f-more{max-width:280px;margin-top:10px;font-size:17px}
.w-trip .f-go{margin-top:18px;justify-content:center}.w-trip .f-go a{border-radius:99px;font-weight:700;background:var(--ink);color:var(--g)}.w-trip .f-go a+a{background:none;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
.w-trip .f-off{background:var(--ink);color:var(--g);font-weight:800;padding:5px 16px;border-radius:99px;margin-bottom:12px}
.w-trip .satel{position:absolute;inset:-4% -22%;z-index:1;pointer-events:none;animation:tspin 26s linear infinite}.w-trip .satel svg{position:absolute;left:50%;top:0;width:52px;margin-left:-26px}@keyframes tspin{to{rotate:360deg}}
.w-trip .tale{max-width:600px;margin:0 auto 14svh;padding:0 22px}.w-trip .tale>div{background:${CREAM};border-radius:36px;padding:30px 26px}.w-trip .tale h3{font-weight:800;font-size:28px;line-height:1.1;margin-bottom:8px}.w-trip .tale p{font-size:19px}
.w-trip .moons{display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:0 12px;max-width:1000px;margin:0 auto 14svh;padding:0 12px}
.w-trip .moons figure{width:min(46%,250px);aspect-ratio:1;border-radius:50%;overflow:hidden;border:7px solid ${CREAM};transform:translateY(calc(var(--i)*26px));background:${CREAM}}.w-trip .moons figure:nth-child(3n+1){width:min(60%,330px)}
.w-trip .moons img{width:100%;height:100%;object-fit:cover;display:block}
.w-trip .ask{padding:0 18px 10svh;text-align:center}.w-trip .ask h2,.w-trip .bye h2{color:${CREAM};font-weight:900;font-size:clamp(38px,11vw,72px);line-height:1;letter-spacing:-.03em;margin-bottom:22px;text-wrap:balance}
.w-trip .ask h2{margin-bottom:-22px;position:relative;z-index:1;color:${NAVY}}.w-trip .ask h2 span{display:inline-block;background:#ffcf5c;padding:.28em .62em .32em;border-radius:99px;font-size:.78em}
.w-trip.hi .ask h2,.w-trip.hi .bye h2{line-height:1.35;font-weight:700}
.w-trip .bye{color:${CREAM};text-align:center;display:flex;flex-direction:column;justify-content:space-between;padding:9svh 20px max(5svh,34px);position:relative;min-height:100svh}.w-trip .bye:before{content:'';position:absolute;inset:-8svh 0 70%;background:linear-gradient(#171a4a00,#171a4ae0 26% 70%,#171a4a00)}.w-trip .bye>*{position:relative}
.w-trip .bye h2{margin:0}.w-trip .bye p{font-size:19px;font-weight:600}.w-trip .bye .b2{padding-top:12px}
.w-trip.flat .bye{min-height:760px}.w-trip.flat .bye .t-drawn{top:52%;width:min(92vw,520px)}.w-trip.flat .bye:before{display:none}.w-trip.flat .bye .t-drawn{position:absolute}.w-trip.flat .hero{min-height:800px;padding-top:44px}.w-trip.flat .say{padding:80px 24px}.w-trip.flat .world,.w-trip.flat .tale,.w-trip.flat .moons{margin-bottom:150px}.w-trip.flat .t-globe,.w-trip.flat .satel{animation:none}.w-trip.flat .ask{padding-bottom:80px}
@media(min-width:900px){.w-trip .hero{align-items:flex-start;text-align:left;justify-content:center;padding:0 0 4svh 7vw}.w-trip .on1{margin:22px 0 0}.w-trip .laps{font-size:38px}.w-trip .t-drawn{left:72%;top:52%;width:110vh}.w-trip.flat .hero .t-drawn,.w-trip.flat .c-stage .t-drawn{width:880px;top:400px}.w-trip.flat .bye .t-drawn{left:50%}
.w-trip .world{margin-left:7vw}.w-trip .world:nth-of-type(even){margin-left:auto;margin-right:7vw}.w-trip .say p{font-size:36px}}
@media(prefers-reduced-motion:reduce){.w-trip .t-globe,.w-trip .satel{animation:none}}`

function World({ f, r, i }: { f: FnView; r: R; i: number }) {
  const skin = BY[f.kind] && !r.fns.slice(0, i).some((x) => x.kind === f.kind) ? BY[f.kind] : ROTA[i % 8],
    [g, , l, ink] = SKIN[skin]
  return (
    <article
      className="world"
      data-off={f.off || undefined}
      style={{ '--g': g, '--ink': ink, '--t': fit([f.title], 0.66, 78, 68) } as React.CSSProperties}
    >
      <Globe skin={skin} n={i + 1} ring={i % 3 === 1} />
      <div className="satel" aria-hidden style={{ animationDuration: `${22 + i * 5}s`, rotate: `${i * 70}deg` }}>
        <svg viewBox="0 0 52 52">
          <circle cx="26" cy="26" r="25" fill={l} />
          <circle cx="18" cy="20" r="6" fill={g} opacity=".6" />
          <circle cx="33" cy="32" r="8" fill={g} opacity=".6" />
          <circle cx="33" cy="14" r="3" fill={g} opacity=".6" />
        </svg>
      </div>
      <Off f={f} r={r} />
      <h2>{f.title}</h2>
      <Facts f={f} r={r} />
    </article>
  )
}
export default function Trip({ invite }: WorldProps) {
  const r = read(invite),
    { L, hi, age } = r,
    flat = useFlat(),
    p = useRef(0),
    cv = useRef<HTMLCanvasElement>(null),
    [on, set] = useState(false),
    dial = useRef<SVGSVGElement>(null),
    left = useCountdown(r.main)
  useEffect(() => {
    if (flat) return
    let end: (() => void) | undefined,
      dead = false
    import('./scene')
      .then(async (s) => {
        await document.fonts.load('800 42px Jost').catch(() => {})
        if (dead || !cv.current) return
        try {
          end = s.start(cv.current, Math.min(100, age), () => p.current)
          set(true)
        } catch {
          /* the drawn sun stays */
        }
      })
      .catch(() => {})
    return () => {
      dead = true
      end?.()
    }
  }, [flat, age])
  const turn = (v: number) => {
    p.current = v
    const d = dial.current
    if (!d) return
    const y = Math.min(1, Math.max(0, (v - 0.06) / 0.8))
    d.style.opacity = v > 0.06 && v < 0.84 ? '1' : '0'
    d.lastElementChild!.textContent = String(Math.max(1, Math.round(1 + y * (age - 1))))
    ;(d.children[2] as SVGCircleElement).style.strokeDashoffset = String(239 * (1 - y))
  }
  const size = { '--n': fit(r.b ? [r.a, r.b] : [r.a], hi ? 0.8 : 0.68, 88, r.b ? 170 : 230) } as React.CSSProperties
  return (
    <main className={`w-trip${hi ? ' hi' : ''}${flat ? ' flat' : ''}`} lang={r.l}>
      <style>{CSS}</style>
      <Travel on={turn} />
      <Stage>
        <div className="sky0" />
        <Drawn years={age} />
        {!flat && <canvas ref={cv} className={on ? 'on' : ''} />}
        {age > 0 && !flat && (
          <svg ref={dial} className="dial" viewBox="0 0 84 84">
            <circle cx="42" cy="42" r="41" fill={CREAM} />
            <circle cx="42" cy="42" r="38" fill="none" stroke="#f3d9a6" strokeWidth="5" />
            <circle
              cx="42"
              cy="42"
              r="38"
              fill="none"
              stroke="#e2452b"
              strokeWidth="5"
              strokeDasharray="239"
              strokeDashoffset="239"
              transform="rotate(-90 42 42)"
            />
            <text x="42" y="53" textAnchor="middle">
              1
            </text>
          </svg>
        )}
      </Stage>
      <header className="c hero full" style={size}>
        {r.invocation && <p className="inv">{r.invocation}</p>}
        {r.to && (
          <p className="to">
            {L.dear} {r.to},
          </p>
        )}
        <h1>
          {r.a}
          {r.b && (
            <>
              <i>{L.and}</i>
              {r.b}
            </>
          )}
        </h1>
        <p className="laps">{age ? (hi ? `सूरज के ${age} चक्कर पूरे` : `${age} trips around the sun`) : r.does}</p>
        {r.main && (
          <p className="on1">
            {r.main.when.weekday}, {r.main.when.d} {r.main.when.month}
          </p>
        )}
      </header>
      {(r.says || r.hosts || age > 0) && (
        <section className="c say">
          <Reveal kind="zoom">
            <p>{r.says || `${r.names} ${age ? L.turns(age) : r.does}`}</p>
            {r.says && age > 0 && invite.kind === 'birthday' && (
              <small>
                {r.a} {L.turns(age)}
              </small>
            )}
            {r.hosts && (
              <small>
                {L.from} {r.hosts}
              </small>
            )}
          </Reveal>
        </section>
      )}
      <div className="c">
        {r.fns.map((f, i) => (
          <World key={f.id} f={f} r={r} i={i} />
        ))}
      </div>
      {r.story.map((s) => (
        <section className="c tale" key={s.title}>
          <Reveal>
            {
              <>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </>
            }
          </Reveal>
        </section>
      ))}
      {r.photos.length > 0 && (
        <section className="c moons" aria-label={L.photos}>
          {r.photos.map((u, i) => (
            <figure key={u} style={{ '--i': [0, 1, -1, 1][i % 4] } as React.CSSProperties}>
              <img src={u} alt="" loading={flat ? 'eager' : 'lazy'} />
            </figure>
          ))}
        </section>
      )}
      <section className="c ask">
        <h2>
          <span>{L.reply}</span>
        </h2>
        <Rsvp
          look={{
            accent: '#e2452b',
            onAccent: '#fff',
            ink: NAVY,
            paper: CREAM,
            line: '#ecd2a0',
            font: hi ? 'Poppins, sans-serif' : 'Jost, Poppins, sans-serif',
            radius: '26px',
          }}
        />
      </section>
      <footer className="c bye">
        {flat && <Drawn years={age} top />}
        <h2 className="b1">
          {age
            ? hi
              ? `चक्कर ${age + 1} यहाँ से शुरू`
              : `Lap ${age + 1} starts here`
            : left
              ? hi
                ? 'मिलते हैं सूरज के उस पार'
                : 'See you on the sunny side'
              : L.done}
        </h2>
        <div className="b2">
          {left && left.days > 0 && (
            <p>
              {left.days} {L.days} {L.togo}
            </p>
          )}
          {r.hashtag && <p>#{r.hashtag}</p>}
        </div>
      </footer>
    </main>
  )
}
