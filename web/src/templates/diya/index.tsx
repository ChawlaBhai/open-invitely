import { useEffect, useRef, type CSSProperties } from 'react'
import '@/fonts/eczar.css'
import { read, Rsvp, useCountdown, type FnView, type WorldProps } from '../kit'
import { base, Facts, fit, n1, Off, Paint, rng, span, Travel, useFlat, type R } from '../_shared/travel'
import { Clay, FarBank } from './art'

const LIT = '#ffe2ad'
const CSS = `${base('w-diya')}
.w-diya{background:#0c0a2a;color:${LIT};font:400 20px/1.42 Eczar,serif}.w-diya h1,.w-diya h2,.w-diya h3{font-weight:600}.w-diya .abs{position:absolute;inset:0}
.w-diya .ghat{position:relative;background:repeating-linear-gradient(#0e0a30 0,#171142 104px,#06041c 104px 108px,#5a4488 108px 111px,#2f2566 111px,#241b56 194px,#06041c 200px) 0 -104px}
.w-diya .ghat:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0000 0 137px,#0907224d 137px 139px,#0000 139px 262px,#0907224d 262px 264px)}
.w-diya .thread{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:1}.w-diya .thread path{fill:none;stroke-linecap:round}
.w-diya .spark{position:absolute;left:0;top:0;width:0;height:0;z-index:2;pointer-events:none;will-change:transform}.w-diya .spark:before{content:'';position:absolute;width:190px;height:190px;left:-95px;top:-95px;border-radius:50%;background:radial-gradient(#fff3c8 0 3%,#ffb33c88 8%,#ff8a1f2e 30%,#0000 68%)}.w-diya .spark svg{position:absolute;width:34px;height:60px;left:-17px;top:-46px;overflow:visible}
.w-diya .d{position:absolute;width:var(--w);transform:translate(-87.5%,-54.5%);z-index:2}.w-diya .d svg{display:block;width:100%;overflow:visible;position:relative}.w-diya .d:before{content:'';position:absolute;left:87%;top:42%;width:calc(var(--w)*var(--g,5.2));aspect-ratio:1/.8;transform:translate(-50%,-50%) scale(.3);border-radius:50%;background:radial-gradient(closest-side,#ffb54a8c,#f27a1c4d 32%,#b8431c1f 62%,#0000);opacity:0;transition:opacity .9s,transform 1.3s cubic-bezier(.2,.8,.3,1);pointer-events:none}.w-diya .d.on:before{opacity:1;transform:translate(-50%,-50%)}
.w-diya .d-clay{filter:brightness(.42) saturate(.7);transition:filter .8s}.w-diya .on>.d-clay{filter:none}.w-diya .d-fl>g{transform:scale(0);transition:transform .5s cubic-bezier(.3,1.8,.5,1)}.w-diya .on .d-fl>g,.w-diya .spark .d-fl>g{transform:none;animation:dflick 1.7s ease-in-out infinite .5s}@keyframes dflick{0%,100%{transform:none}22%{transform:scale(.93,1.07) skewX(3deg)}48%{transform:scale(1.05,.94) skewX(-4deg)}74%{transform:scale(.97,1.04) skewX(2deg)}}
.w-diya .hero{position:relative;z-index:3;text-align:center;overflow:hidden;background:radial-gradient(90% 52% at 50% 74%,#a04a1c 0,#5c2650 38%,#0c0a2a00 100%),linear-gradient(#0c0a2a 40%,#171142)}.w-diya .hero .step{position:absolute;left:0;right:0;bottom:0;height:20svh;background:linear-gradient(#6a3340,#231749 10%,#171142);border-top:4px solid #d88a4a}.w-diya .hero .step:before{content:'';position:absolute;inset:0;background:radial-gradient(60% 90% at 50% 0,#ff9d2e99,#0000)}
.w-diya .d-bank{overflow:visible}.w-diya .hero .lamp{position:absolute;left:50%;bottom:9svh;width:min(66vw,38svh);transform:translateX(-50%);z-index:3}.w-diya .hero .lamp:before{content:'';position:absolute;left:87%;top:30%;width:210%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,#ffcf6bb0,#ff8a1f55 26%,#ff6a1022 54%,#0000);animation:dglow 3s ease-in-out infinite}@keyframes dglow{50%{opacity:.82;transform:translate(-50%,-50%) scale(1.05)}}.w-diya .lamp svg{display:block;width:100%;overflow:visible;position:relative}
.w-diya .words{position:relative;z-index:4;padding:max(8.5svh,58px) 16px 0}.w-diya .inv{font-size:24px;color:#ffc56e;margin-bottom:8px}.w-diya .to{font-size:22px}.w-diya h1{font-size:var(--n);line-height:.98;letter-spacing:-.025em;margin:6px 0 10px;color:#ffd98f;text-wrap:balance;text-shadow:0 0 50px #ff8a1f88}.w-diya.hi h1{line-height:1.3}.w-diya h1 i{display:block;font-style:normal;font-weight:400;font-size:25px;letter-spacing:0;line-height:1.25;color:${LIT}}.w-diya .does{font-size:clamp(23px,6.4vw,34px);line-height:1.2;font-weight:500}.w-diya.hi .does{line-height:1.4}.w-diya .date{font-size:21px;margin-top:4px}
.w-diya .blk{position:relative;z-index:3;width:min(86vw,520px);margin:0 auto;text-align:center;padding:var(--pt,44px) 0 40px;transition:opacity .9s,filter .9s}.w-diya .blk.dim{opacity:.55}
.w-diya .say{font-size:clamp(32px,8.8vw,54px);line-height:1.16;font-weight:500;letter-spacing:-.015em;text-wrap:balance;color:#ffd98f}.w-diya.hi .say{line-height:1.4}.w-diya .from{font-size:21px;margin-top:12px}
.w-diya .fn{--pt:min(47vw,262px)}.w-diya .slab{position:relative;padding:34px 20px 34px;background:radial-gradient(100% 80% at 50% 0,#7a3226,#3b1a48 62%,#251450);border-top:5px solid #f0a355;border-radius:4px;box-shadow:0 14px 0 #0a0724,0 40px 60px -10px #05031a}.w-diya .slab:before,.w-diya .slab:after{content:'';position:absolute;top:0;bottom:0;width:14px;background:radial-gradient(circle at 50% 50%,#ffb02e 0 5.500px,#d8700f 6px 7px,#0000 7.500px) 0 0/14px 15px}.w-diya .slab:before{left:-7px}.w-diya .slab:after{right:-7px}
.w-diya .slab h2{font-size:var(--t);line-height:1.02;letter-spacing:-.025em;margin-bottom:8px;color:#ffd98f}.w-diya.hi .slab h2{line-height:1.35}.w-diya .f-wd{font-size:21px}.w-diya .f-dm{display:block;font-size:clamp(39px,11vw,54px);font-weight:600;line-height:1.08;letter-spacing:-.02em;color:#fff3d6}.w-diya.hi .f-dm{line-height:1.35}.w-diya .f-at{font-size:27px;font-weight:600;line-height:1.25;margin-bottom:10px;color:#ffc56e}.w-diya .f-pl{font-size:25px;font-weight:600;line-height:1.18}.w-diya.hi .f-pl{line-height:1.4}.w-diya .f-ad,.w-diya .f-more{font-size:19px;line-height:1.35}.w-diya .f-more{margin-top:9px}.w-diya .f-more b{font-weight:600;color:#ffc56e}
.w-diya .f-go{justify-content:center;margin-top:18px}.w-diya .f-go a{background:#ffb743;color:#2a0f2e;border-radius:4px;font-weight:600;font-size:17px;padding:0 16px}.w-diya .f-go a+a{background:none;color:${LIT};box-shadow:inset 0 0 0 2px #ffb743}.w-diya .f-off{display:inline-block;background:#fff3d6;color:#7a1f1f;padding:2px 14px;font-weight:600;border-radius:3px;margin-bottom:6px}
.w-diya .tale{--pt:150px}.w-diya .tale:before{content:'';position:absolute;z-index:-1;inset:130px -6px 20px;border-radius:16px;background:#1a1250e6}.w-diya .tale h3{font-size:36px;line-height:1.12;color:#ffd98f}.w-diya.hi .tale h3{line-height:1.4}.w-diya .tale p{font-size:21px;margin-top:8px}
.w-diya .pic{--pt:130px;width:min(84vw,460px)}.w-diya .pics{position:relative;z-index:3;max-width:1000px;margin:0 auto}.w-diya .pic figure{position:relative;border-top:5px solid #f0a355;box-shadow:0 12px 0 #0a0724,0 0 70px #ff8a1f40}.w-diya .pic img{display:block;width:100%;aspect-ratio:5/4;object-fit:cover}
.w-diya .ask{--pt:min(50vw,260px);width:min(90vw,480px)}.w-diya .ask h2{font-size:clamp(46px,12.800vw,66px);line-height:1.03;letter-spacing:-.025em;margin-bottom:20px;color:#ffd98f}.w-diya.hi .ask h2,.w-diya.hi .bye h2{line-height:1.36}
.w-diya .bye{position:relative;z-index:4;overflow:hidden;text-align:center;background:linear-gradient(#171142,#0c0a2a 5%,#2a1a5c 30%,#a8485a 38%,#e08a4e 44%,#120d38 44.200%)}.w-diya .bye .d-bank{position:absolute;left:0;right:0;bottom:55.800%;width:100%;height:22svh}.w-diya .bye .txt{position:relative;z-index:3;padding:5svh 14px 0}.w-diya .bye h2{font-size:clamp(46px,13vw,100px);line-height:1;letter-spacing:-.03em;color:#ffd98f;text-wrap:balance}.w-diya .bye p{font-size:21px;margin-top:8px}.w-diya .river{position:absolute;left:0;right:0;top:44%;bottom:0}.w-diya .d-far{animation:dfar 2.8s ease-in-out infinite}@keyframes dfar{50%{opacity:.35}}
.w-diya.flat *{animation:none!important;transition:none!important}.w-diya.flat .hero,.w-diya.flat .bye{height:800px;min-height:0}.w-diya.flat .d-bank{height:170px}
@media(max-width:899px) and (max-height:700px){.w-diya .words{padding-top:56px}.w-diya .hero .lamp{width:31svh}}@media(min-width:900px){.w-diya .bye .d-bank{transform:scaleY(.6);transform-origin:50% 100%}.w-diya .bye h2{font-size:80px}.w-diya .bye .txt{padding-top:3svh}}
@media(prefers-reduced-motion:reduce){.w-diya *{animation:none!important}}`

const Lamp = ({
  x,
  y,
  w = 92,
  big,
  id,
  g,
}: {
  x: string
  y: string
  w?: string | number
  big?: boolean
  id: string
  g?: number
}) => (
  <div
    className="d"
    data-d
    style={{ left: x, top: y, '--w': typeof w === 'number' ? `${w}px` : w, '--g': g } as CSSProperties}
    aria-hidden
  >
    <Clay id={id} big={big} />
  </div>
)
const Fun = ({ f, r, i }: { f: FnView; r: R; i: number }) => (
  <section
    className="blk fn dim"
    data-off={f.off || undefined}
    style={{ '--t': fit([f.title], 0.58, 72, 74) } as CSSProperties}
  >
    <Lamp id={`f${i}`} x={i % 2 ? '46%' : '76%'} y="min(30vw,172px)" w="min(46vw,240px)" big g={3} />
    <Lamp id={`a${i}`} x={i % 2 ? '96%' : '14%'} y="min(16vw,96px)" w={62} />
    <div className="slab">
      <Off f={f} r={r} />
      <h2>{f.title}</h2>
      <Facts f={f} r={r} />
    </div>
  </section>
)
export default function Diya({ invite }: WorldProps) {
  const r = read(invite),
    { L, hi, age, main } = r,
    flat = useFlat(),
    left = useCountdown(main),
    ghat = useRef<HTMLDivElement>(null),
    svg = useRef<SVGSVGElement>(null),
    spark = useRef<HTMLDivElement>(null),
    at = useRef<{ len: number; ys: number[]; pts: [number, number][]; on: number[]; ds: HTMLElement[]; h: number }>({
      len: 0,
      ys: [],
      pts: [],
      on: [],
      ds: [],
      h: 0,
    }),
    t = (e: string, h: string) => (hi ? h : e)
  const words = r.b ? [r.a, r.b] : r.a.split(' ')
  const lightTo = (y: number) => {
    const g = ghat.current,
      s = svg.current,
      m = at.current
    if (!g || !s || !m.pts.length) return
    let k = 0
    while (k < m.pts.length - 1 && m.pts[k][1] < y) k++
    const [x, py] = m.pts[k],
      d = (m.len * k) / (m.pts.length - 1)
    s.querySelectorAll('path').forEach((e) => {
      e.style.strokeDashoffset = String(m.len - d)
    })
    const sp = spark.current!
    sp.style.transform = `translate3d(${x}px,${py}px,0)`
    sp.style.opacity = flat || k >= m.pts.length - 1 || k === 0 ? '0' : '1'
    m.ds.forEach((e, i) => {
      const on = k >= m.on[i]
      if (e.classList.contains('on') !== on) {
        e.classList.toggle('on', on)
        if (e.style.getPropertyValue('--w').includes('46vw')) e.closest('.blk')?.classList.toggle('dim', !on)
      }
    })
  }
  // the road of the flame goes through the wick of every lamp, wherever the page has put them
  useEffect(() => {
    const g = ghat.current!,
      s = svg.current!
    const wick = (e: HTMLElement) => {
        const q = e.getBoundingClientRect()
        return q.top + q.height * 0.53
      },
      lay = () => {
        const b = g.getBoundingClientRect(),
          ds = [...g.querySelectorAll<HTMLElement>('[data-d]')].sort((a, c) => wick(a) - wick(c)),
          p = ds.map((e) => {
            const q = e.getBoundingClientRect()
            return [q.left - b.left + q.width * 0.875, q.top - b.top + q.height * 0.53]
          })
        if (Math.abs(at.current.h - b.height) < 2 && at.current.ds.length === ds.length) return
        let d = `M${n1(b.width / 2)} -10`,
          last = [b.width / 2, -10]
        for (const q of p) {
          const c = (q[1] - last[1]) * 0.5
          d += `C${n1(last[0])} ${n1(last[1] + c)} ${n1(q[0] + (last[0] - q[0]) * 0.1)} ${n1(q[1] - c * 0.8)} ${n1(q[0])} ${n1(q[1])}`
          last = q
        }
        s.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`)
        const ps = s.querySelectorAll('path')
        ps.forEach((e) => e.setAttribute('d', d))
        const len = ps[0].getTotalLength(),
          N = Math.min(1400, Math.ceil(b.height / 7)),
          pts: [number, number][] = []
        for (let i = 0; i <= N; i++) {
          const q = ps[0].getPointAtLength((len * i) / N)
          pts.push([q.x, q.y])
        }
        ps.forEach((e) => {
          e.style.strokeDasharray = String(len)
        })
        at.current = {
          len,
          ys: p.map((q) => q[1]),
          pts,
          on: p.map((q) => pts.findIndex((z) => z[1] >= q[1] - 4)),
          ds,
          h: b.height,
        }
        lightTo(flat ? 1e9 : innerHeight * 0.62 - b.top)
      }
    lay()
    const o = new ResizeObserver(lay)
    o.observe(g)
    return () => o.disconnect()
  }, [flat])
  const float = useRef(0)
  const river = (c: CanvasRenderingContext2D, w: number, h: number, s: number) => {
    const p = flat ? 1 : float.current,
      g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#6b2f56')
    g.addColorStop(0.16, '#2c1c5e')
    g.addColorStop(1, '#0c0a2a')
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 1
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    const q = rng(12),
      n = Math.round(46 + Math.min(70, w / 14)),
      L: [number, number, number, number][] = []
    for (let i = 0; i < n; i++) {
      const z = Math.pow((i + 0.5) / n, 1.5),
        dx = q(),
        ph = q() * 6.28,
        on = span(p * 1.25, z * 0.8, z * 0.8 + 0.12)
      L.push([
        (((dx * 1.16 - 0.08) * w + Math.sin(s * 0.22 + ph) * 12 * (z + 0.2) + s * 2.4 * (z + 0.1)) % (w * 1.1)) -
          w * 0.02,
        h * (0.05 + z * 0.9) + Math.sin(s * 0.9 + ph) * 3 * z,
        0.2 + z * 1.1,
        on * (0.86 + 0.14 * Math.sin(s * 7 + ph)),
      ])
    }
    c.globalCompositeOperation = 'lighter'
    for (const [x, y, z, a] of L) {
      if (a < 0.02) continue
      const R = 74 * z
      const e = c.createRadialGradient(x, y - 10 * z, 0, x, y - 10 * z, R)
      e.addColorStop(0, `rgba(255,170,60,${0.5 * a})`)
      e.addColorStop(0.35, `rgba(240,110,30,${0.17 * a})`)
      e.addColorStop(1, 'rgba(200,60,20,0)')
      c.fillStyle = e
      c.fillRect(x - R, y - R - 10 * z, R * 2, R * 2)
      for (let k = 0; k < 6; k++) {
        c.fillStyle = `rgba(255,165,60,${a * (0.42 - k * 0.062)})`
        const wd = (15 - k * 1.2) * z
        c.fillRect(x - wd / 2 + Math.sin(s * 2.2 + k * 1.4 + x) * 3.4 * z, y + (9 + k * 7.5) * z, wd, 2.6 * z)
      }
    }
    c.globalCompositeOperation = 'source-over'
    for (const [x, y, z, a] of L) {
      c.fillStyle = a > 0.3 ? '#2f7a4a' : '#1d2a4a'
      c.beginPath()
      c.ellipse(x, y + 5 * z, 21 * z, 6 * z, 0, 0, 7)
      c.fill()
      c.fillStyle = a > 0.3 ? '#b8502a' : '#3a2048'
      c.beginPath()
      c.ellipse(x, y, 13 * z, 7 * z, 0, 0, 3.15)
      c.fill()
      if (a > 0.05) {
        c.fillStyle = '#ffe9a8'
        const H = 21 * z * a
        c.beginPath()
        c.moveTo(x, y - H)
        c.quadraticCurveTo(x + 6.5 * z, y - 3 * z, x, y)
        c.quadraticCurveTo(x - 6.5 * z, y - 3 * z, x, y - H)
        c.fill()
      }
    }
  }
  return (
    <main className={`w-diya${hi ? ' hi' : ''}${flat ? ' flat' : ''}`} lang={r.l}>
      <style>{CSS}</style>
      <header
        className="hero full"
        style={
          {
            '--n': `min(${fit(words, hi ? 0.68 : 0.6, 90, 220)}, ${flat ? '120px' : words.length > 2 || r.b ? (hi ? '9svh' : '11svh') : '20svh'})`,
          } as CSSProperties
        }
      >
        <div className="words" style={r.to ? undefined : { paddingTop: '18svh' }}>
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
          <p className="does">{age && !r.b ? L.turns(age) : r.does}</p>
          {main && (
            <p className="date">
              {main.when.weekday}, {main.when.d} {main.when.month}
            </p>
          )}
        </div>
        <div className="step" />
        <div className="lamp on" aria-hidden>
          <Clay id="h" big />
        </div>
      </header>
      <div className="ghat" ref={ghat}>
        <Travel on={(_, px) => lightTo(flat ? 1e9 : px + innerHeight * 0.62)} />
        <svg className="thread" ref={svg} aria-hidden>
          <path stroke="#ff8a1f" strokeWidth="13" opacity=".2" />
          <path stroke="#ffb94a" strokeWidth="3" />
        </svg>
        <div className="spark" ref={spark} aria-hidden>
          <svg viewBox="-20 -84 40 90">
            <g className="d-fl">
              <g>
                <path d="M0 0C-20-16-19-42 0-84 19-42 20-16 0 0Z" fill="#ff9a2e" />
                <path d="M0-2C-10-14-9-30 0-54 9-30 10-14 0-2Z" fill="#fff6d2" />
              </g>
            </g>
          </svg>
        </div>
        {(r.says || r.hosts) && (
          <section className="blk" style={{ '--pt': '112px' } as CSSProperties}>
            <Lamp id="s1" x="20%" y="40px" w={70} />
            <Lamp id="s2" x="98%" y="62px" />
            {r.says && <p className="say">{r.says}</p>}
            {r.hosts && (
              <p className="from">
                {L.from} {r.hosts}
              </p>
            )}
          </section>
        )}
        {r.fns.map((f, i) => (
          <Fun key={f.id} f={f} r={r} i={i} />
        ))}
        {r.story.map((s, i) => (
          <section className="blk tale" key={s.title}>
            <Lamp id={`t${i}`} x={i % 2 ? '26%' : '88%'} y="92px" w={104} />
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </section>
        ))}
        {r.photos.length > 0 && (
          <section className="pics" aria-label={L.photos}>
            {r.photos.map((u, i) => (
              <div
                className="blk pic"
                key={u}
                style={{ marginLeft: `clamp(4vw,${i % 2 ? '46%' : '6%'},calc(100% - min(84vw,460px) - 4vw))` }}
              >
                <Lamp id={`p${i}`} x={i % 2 ? '24%' : '86%'} y="93px" w={96} />
                <figure>
                  <img src={u} alt="" loading={flat ? 'eager' : 'lazy'} />
                </figure>
              </div>
            ))}
          </section>
        )}
        <section className="blk ask">
          <Lamp id="q" x="74%" y="min(34vw,176px)" w="min(40vw,200px)" big g={3.4} />
          <h2>{L.reply}</h2>
          <Rsvp
            look={{
              accent: '#ffb743',
              onAccent: '#2a0f2e',
              ink: '#ffe9c4',
              paper: '#2b1650',
              line: '#7a4a62',
              font: 'Eczar, serif',
              radius: '4px',
            }}
          />
        </section>
        <div style={{ height: 90 }} />
      </div>
      <footer className="bye full">
        <Travel
          on={(_, px, h) => {
            float.current = span(px, -innerHeight * 0.55, h - innerHeight - 4)
          }}
        />
        <div className="txt">
          <h2>{t('Every lamp is lit', 'हर दीया जल उठा')}</h2>
          <p>{left && left.days > 0 ? `${left.days} ${L.days} ${L.togo}` : L.done}</p>
        </div>
        <FarBank />
        <Paint className="river" style={{ height: '56%', position: 'absolute' }} draw={river} />
      </footer>
    </main>
  )
}
