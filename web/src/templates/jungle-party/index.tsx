import { useRef, type CSSProperties, type ReactNode } from 'react'
import '@/fonts/lilita-one.css'
import '@/fonts/baloo-2.css'
import { read, Rsvp, useCountdown, type FnView, type WorldProps } from '../kit'
import { base, Facts, fit, graphemes, Off, span, Travel, useFlat, useLit, type R } from '../_shared/travel'
import { Friend, type Beast } from './animals'
import { Banana, Bush, Fern, Flower, Monstera, Vine } from './leaves'

const DEEP = '#0b3d33',
  PAPER = '#fff6e0',
  TRIO: [Beast, Beast, Beast][] = [
    ['tiger', 'toucan', 'sloth'],
    ['elephant', 'monkey', 'lion'],
    ['croc', 'giraffe', 'toucan'],
    ['lion', 'sloth', 'monkey'],
    ['monkey', 'elephant', 'croc'],
  ]
/** clearing, board, board ink, trim */
const CLEAR: [string, string, string, string][] = [
  ['#8fdc6a', '#ff7a59', '#3d0f0a', '#ffd23f'],
  ['#ffd45e', '#3fb3e8', '#06283f', '#fff6e0'],
  ['#7fdcc4', '#ffcf3d', '#4a2600', '#ff6b8f'],
  ['#ffb59a', '#8f6be8', '#ffffff', '#ffd23f'],
  ['#b8e86b', '#ff86ab', '#4a0a26', '#fff6e0'],
]
const CSS = `${base('w-jun')}
.w-jun{background:#8fdc6a;color:${DEEP};font:600 19px/1.4 'Baloo 2',sans-serif}
.w-jun h1,.w-jun h2,.w-jun h3{font-family:'Lilita One','Baloo 2',sans-serif;font-weight:400}.w-jun.hi h1,.w-jun.hi h2,.w-jun.hi h3{font-weight:800}
.w-jun svg{display:block;width:100%;overflow:visible}.w-jun .lf{position:absolute;pointer-events:none;will-change:transform}.w-jun .lf>i{display:block;transform-origin:var(--o,50% 100%);animation:zsway 5.5s ease-in-out infinite alternate}@keyframes zsway{from{transform:rotate(-3.5deg)}to{transform:rotate(3.5deg)}}
.w-jun .friend{position:absolute;padding:0;border:0;background:none;cursor:pointer;display:block;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.w-jun .friend:focus-visible{outline:4px solid ${DEEP};border-radius:50%}
.w-jun .z-body{transform-origin:100px 200px}.w-jun .hey .z-body{animation:zhop .55s cubic-bezier(.3,0,.3,1) 3}@keyframes zhop{0%,100%{transform:none}20%{transform:scale(1.1,.86)}55%{transform:translateY(-34px) scale(.95,1.07) rotate(5deg)}85%{transform:scale(1.06,.93)}}
.w-jun .z-hat{transform:scale(0) rotate(-60deg);transform-origin:0 8px}.w-jun .hatted .z-hat{transform:rotate(8deg)}.w-jun .hey .z-hat{animation:zhat .5s cubic-bezier(.3,1.7,.5,1) both}@keyframes zhat{to{transform:rotate(8deg)}}
.w-jun .z-ha{opacity:0}.w-jun .hey .z-ha{opacity:1}.w-jun .z-eye{animation:zblink 4.6s infinite;animation-delay:var(--bl,0s)}@keyframes zblink{0%,94%,100%{transform:none}97%{transform:scaleY(.08)}}
.w-jun .z-ear{transform-origin:52px 100px;animation:zear 2.8s ease-in-out infinite alternate}.w-jun .z-ear.r{transform-origin:148px 100px;animation-name:zear2}@keyframes zear{to{transform:rotate(7deg)}}@keyframes zear2{to{transform:rotate(-7deg)}}.w-jun .hey .z-ear{animation-duration:.18s}.w-jun .hey .z-wing{transform-origin:40px 122px;animation:zwing .16s ease-in-out infinite alternate}@keyframes zwing{to{transform:rotate(46deg)}}
.w-jun .z-pop rect{animation:zpop .9s cubic-bezier(.1,.7,.4,1) both}@keyframes zpop{from{opacity:1}to{transform:translate(var(--x),var(--y)) rotate(300deg);opacity:0}}
.w-jun .paws{position:absolute;left:14%;right:14%;bottom:-7%;height:15%;background:radial-gradient(closest-side,var(--k) 0 96%,#0000) 0 0/30% 100% no-repeat,radial-gradient(closest-side,var(--k) 0 96%,#0000) 100% 0/30% 100% no-repeat;z-index:3}
.w-jun .hero{position:relative;overflow:hidden;text-align:center;background:linear-gradient(#7fdcf5,#d5f6d8 52%,#8fdc6a 74%)}
.w-jun .sun{position:absolute;left:50%;top:4%;width:min(120vw,820px);aspect-ratio:1;transform:translateX(-50%);background:repeating-conic-gradient(#fff3 0 9deg,#fff0 9deg 18deg);border-radius:50%;-webkit-mask:radial-gradient(#000 20%,#0000 68%);mask:radial-gradient(#000 20%,#0000 68%);animation:zspin 80s linear infinite}@keyframes zspin{to{rotate:360deg}}
.w-jun .words{position:relative;z-index:4;padding:max(4.5svh,56px) 14px 0}
.w-jun .to{font-weight:800;font-size:21px}
.w-jun h1{font-size:var(--n);line-height:.98;margin:2px 0 6px;color:#ffd23f;paint-order:stroke;-webkit-text-stroke:max(.1em,9px) ${DEEP};filter:drop-shadow(0 7px 0 #0b3d3340)}.w-jun h1 span{display:inline-block;animation:zlet 3.4s ease-in-out infinite;white-space:pre}@keyframes zlet{0%,100%{transform:rotate(var(--r)) translateY(0)}50%{transform:rotate(calc(var(--r)*-.6)) translateY(-5px)}}
.w-jun h1 span:nth-child(4n+2){color:#ff8f6b}.w-jun h1 span:nth-child(4n+3){color:#ffffff}.w-jun h1 span:nth-child(4n+4){color:#ff9dbb}.w-jun.hi h1{line-height:1.3}.w-jun h1 em{display:block;font:800 26px/1.2 'Baloo 2';color:${DEEP};-webkit-text-stroke:0}
.w-jun .badge{display:inline-block;background:#e23d5e;color:#fff;font:400 clamp(27px,7.6vw,42px)/1 'Lilita One','Baloo 2';padding:.34em .7em .3em;border-radius:16px;transform:rotate(-2deg)}.w-jun.hi .badge{font-weight:800;line-height:1.3}
.w-jun .date{display:block;width:max-content;margin:10px auto 0;background:${PAPER};border-radius:99px;padding:6px 18px;font-weight:800;font-size:19px}
.w-jun .tap{position:absolute;left:0;right:0;bottom:2.6svh;z-index:7;text-align:center}.w-jun .tap span{background:${DEEP};color:${PAPER};padding:8px 20px 7px;border-radius:99px;font-weight:700;font-size:18px}
.w-jun .clr{position:relative;padding:min(40vw,210px) 0 min(38vw,200px);background:var(--g)}
.w-jun .clr:before{content:'';position:absolute;left:0;right:0;top:-46px;height:50px;background:radial-gradient(60px 52px at 50% 100%,var(--g) 97%,#0000) 0 0/104px 50px repeat-x}
.w-jun .board{position:relative;z-index:2;width:min(86vw,460px);margin:0 auto}
.w-jun .ropes{position:absolute;left:12%;right:12%;top:max(-34vw,-180px);height:min(36vw,190px);display:flex;justify-content:space-between}.w-jun .ropes svg{width:34px;height:100%}
.w-jun .plank{position:relative;z-index:2;background:var(--b);color:var(--ink);border-radius:34px;border:9px solid var(--t);box-shadow:0 14px 0 #0b3d3330,inset 0 0 0 4px #0000001c;padding:32px 20px 28px;text-align:center;animation:zsign 6s ease-in-out infinite;transform-origin:50% -120px;background-image:repeating-linear-gradient(#0000 0 74px,#00000014 74px 78px)}@keyframes zsign{0%,100%{transform:rotate(-.9deg)}50%{transform:rotate(.9deg)}}
.w-jun .plank h2{font-size:var(--s);line-height:1;margin-bottom:6px}.w-jun.hi .plank h2{line-height:1.25}
.w-jun .f-wd{font-weight:700;font-size:21px}.w-jun .f-dm{display:block;font:400 clamp(37px,10.5vw,50px)/1.05 'Lilita One','Baloo 2'}.w-jun.hi .f-dm{font-weight:800;line-height:1.3}.w-jun .f-at{font-weight:800;font-size:27px;line-height:1.2;margin-bottom:8px}.w-jun .f-pl{font-weight:800;font-size:24px;line-height:1.15}.w-jun .f-ad,.w-jun .f-more{font-size:19px}.w-jun .f-more{margin-top:8px}.w-jun .f-more b{font-weight:800}
.w-jun .f-go{justify-content:center;margin-top:16px}.w-jun .f-go a{background:${DEEP};color:#fff;border-radius:99px;font-weight:800;font-size:17px;box-shadow:0 5px 0 #0003;padding:0 16px}.w-jun .f-go a+a{background:#fff;color:${DEEP}}
.w-jun .f-off{display:inline-block;background:${DEEP};color:#fff;border-radius:12px;padding:3px 16px;font-weight:800;margin-bottom:6px}
.w-jun .up{position:absolute;z-index:1;transition:transform .9s cubic-bezier(.3,1.5,.5,1);transform:translateY(62%)}.w-jun .on .up{transform:none}.w-jun .up .friend{position:relative;width:100%}
.w-jun .bot{position:absolute;left:-4%;right:-4%;bottom:-6px;height:min(26vw,150px);z-index:4;pointer-events:none}.w-jun .bot svg{height:100%}
.w-jun .tale{position:relative;background:#7fdcf5;padding:80px 20px 110px;display:grid;grid-template-columns:minmax(0,1fr);gap:26px;justify-items:center}.w-jun .bubble{position:relative;background:${PAPER};border-radius:40px;padding:24px 26px;max-width:520px;width:100%}.w-jun .bubble:after{content:'';position:absolute;left:64px;top:98%;border:solid #0000;border-width:28px 30px 0 0;border-top-color:${PAPER}}.w-jun .bubble h3{font-size:31px;line-height:1.15;color:#c22e4c}.w-jun .bubble p{font-size:20px}
.w-jun .tale:before,.w-jun .pics:before{content:'';position:absolute;left:0;right:0;top:-46px;height:50px;background:radial-gradient(60px 52px at 50% 100%,#7fdcf5 97%,#0000) 0 0/104px 50px repeat-x}.w-jun .tale{z-index:9}.w-jun .pics{z-index:9;position:relative;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:34px 20px;background:#7fdcf5;padding:20px 16px 150px}.w-jun .pics figure{width:min(42vw,270px);position:relative;border-radius:50% 50% 46% 54%/54% 48% 52% 46%;padding:12px;background:var(--k);animation:zsway 6s ease-in-out infinite alternate}.w-jun .pics figure:nth-child(3n+1){width:min(70vw,360px)}.w-jun .pics img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:inherit}.w-jun .pics .fl{position:absolute;width:30%;right:-4%;bottom:-3%}
.w-jun .ask{position:relative;background:#17a05d;padding:min(38vw,210px) 16px 90px;text-align:center}.w-jun .ask:before{content:'';position:absolute;left:0;right:0;top:-46px;height:50px;background:radial-gradient(60px 52px at 50% 100%,#17a05d 97%,#0000) 0 0/104px 50px repeat-x}.w-jun .ask .in{position:relative;max-width:470px;margin:0 auto}.w-jun .ask h2{position:relative;z-index:2;background:#ffd23f;border-radius:24px 24px 0 0;font-size:clamp(40px,11.4vw,56px);line-height:1;padding:20px 10px 14px}.w-jun.hi .ask h2{line-height:1.3}
.w-jun .bye{position:relative;overflow:hidden;text-align:center;background:linear-gradient(#0f6b58,#17a05d 45%,#57c84d);color:#fff}.w-jun .bye h2{position:relative;z-index:3;font-size:clamp(50px,14vw,110px);line-height:1;padding:7svh 14px 0;color:#ffd23f;paint-order:stroke;-webkit-text-stroke:12px ${DEEP};text-wrap:balance}.w-jun.hi .bye h2{line-height:1.3}.w-jun .bye>p{position:relative;z-index:3;font-weight:800;font-size:22px;background:${DEEP};display:inline-block;border-radius:99px;padding:6px 20px;margin-top:14px}
.w-jun .crowd{position:absolute;left:50%;bottom:0;width:max(100%,430px);max-width:1000px;aspect-ratio:1/1.22;transform:translateX(-50%)}.w-jun .bunt{position:absolute;left:0;right:0;top:0;height:60px;z-index:2}
.w-jun.flat *{animation:none!important;transition:none!important}.w-jun.flat .hero,.w-jun.flat .bye{height:800px;min-height:0}.w-jun.flat .bye h2{padding-top:60px}
@media(min-width:900px){.w-jun .pair{display:grid;grid-template-columns:1fr 1fr}.w-jun .pair .clr:only-child{grid-column:1/-1}.w-jun .crowd{aspect-ratio:1/.62;max-width:min(1100px,102svh)}.w-jun .crowd [data-w=toucan]{left:-17%!important;bottom:20%!important}.w-jun .crowd [data-w=sloth]{right:-16%!important;bottom:18%!important}.w-jun .bye h2{padding-top:7.5svh}.w-jun .hero .words{padding-top:3svh}}
@media(prefers-reduced-motion:reduce){.w-jun *{animation:none!important}}`

/** A leaf that is pushed aside by the scroll. */
const Leaf = ({ children, style, o }: { children: ReactNode; style: CSSProperties; o?: string }) => (
  <div className="lf" data-lf aria-hidden style={{ ...style, '--o': o } as CSSProperties}>
    <i>{children}</i>
  </div>
)
const Up = ({ who, style, paws = true, d = 0 }: { who: Beast; style: CSSProperties; paws?: boolean; d?: number }) => (
  <div className="up" style={{ ...style, transitionDelay: `${d}ms` }}>
    <Friend who={who} paws={paws} />
  </div>
)
function Clearing({ f, r, i }: { f: FnView; r: R; i: number }) {
  const [ref, on] = useLit<HTMLElement>('0px 0px -26% 0px'),
    [g, b, ink, t] = CLEAR[i % 5],
    [x, y, z] = TRIO[i % 5]
  return (
    <section
      ref={ref}
      className={`clr${on ? ' on' : ''}`}
      data-off={f.off || undefined}
      style={
        {
          '--g': g,
          '--b': b,
          '--ink': ink,
          '--t': t,
          '--s': fit([f.title], 0.58, 66, 74),
          zIndex: i + 2,
        } as CSSProperties
      }
    >
      <Leaf style={{ width: 'min(46vw,300px)', left: '-14%', top: '14%', rotate: '52deg' }}>
        <Monstera a={i % 2 ? '#1fae78' : '#17a05d'} />
      </Leaf>
      <Leaf style={{ width: 'min(30vw,190px)', right: '-9%', top: '34%', rotate: '-58deg' }}>
        <Banana />
      </Leaf>
      <div className="board">
        <div className="ropes" aria-hidden>
          <Vine />
          <Vine flip />
        </div>
        <Up who={x} style={{ width: '43%', left: '5%', bottom: 'calc(100% - 26px)', zIndex: 3 }} />
        <Up who={y} d={160} style={{ width: '37%', right: '6%', bottom: 'calc(100% - 26px)', zIndex: 3 }} />
        <div className="plank">
          <Off f={f} r={r} />
          <h2>{f.title}</h2>
          <Facts f={f} r={r} />
        </div>
      </div>
      <Up
        who={z}
        paws={false}
        d={320}
        style={{
          width: 'min(37vw,200px)',
          left: i % 2 ? '8%' : 'auto',
          right: i % 2 ? 'auto' : '8%',
          bottom: 'min(9vw,50px)',
          zIndex: 3,
        }}
      />
      <div className="bot" aria-hidden>
        <Bush />
      </div>
      <Leaf
        style={{ width: 'min(20vw,100px)', [i % 2 ? 'right' : 'left']: '12%', bottom: 'min(15vw,84px)', zIndex: 5 }}
      >
        <Flower a={['#ff6b8f', '#fff6e0', '#ff7a59'][i % 3]} />
      </Leaf>
    </section>
  )
}
export default function JungleParty({ invite }: WorldProps) {
  const r = read(invite),
    { L, hi, age, main } = r,
    flat = useFlat(),
    left = useCountdown(main),
    hero = useRef<HTMLElement>(null),
    names = r.b ? [r.a, r.b] : [r.a],
    long = names.some((n) => n.length > 9),
    t = (e: string, h: string) => (hi ? h : e)
  // the curtain of leaves opens as you go in
  const open = (_: number, px: number, h: number) => {
    const q = flat ? 0 : span(px / h, 0, 0.8)
    hero.current?.querySelectorAll<HTMLElement>('.lf').forEach((e, i) => {
      e.style.transform = `translate3d(${(i % 2 ? 1 : -1) * q * 46}%,${q * -12}%,0) rotate(${(i % 2 ? 1 : -1) * q * 22}deg)`
    })
  }
  const pairs: FnView[][] = []
  for (let i = 0; i < r.fns.length; i += 2) pairs.push(r.fns.slice(i, i + 2))
  return (
    <main className={`w-jun${hi ? ' hi' : ''}${flat ? ' flat' : ''}`} lang={r.l}>
      <style>{CSS}</style>
      <header
        className="hero full"
        ref={hero}
        style={
          {
            '--n': `min(${fit(names, hi ? 0.72 : 0.6, 86, 260)}, ${flat ? '190px' : r.b ? '14svh' : '26svh'})`,
          } as CSSProperties
        }
      >
        <Travel on={open} />
        <div className="sun" aria-hidden />
        <div className="words">
          {r.to ? (
            <p className="to">
              {L.dear} {r.to},
            </p>
          ) : r.invocation ? (
            <p className="to">{r.invocation}</p>
          ) : null}
          <h1 aria-label={r.names}>
            {names.map((n, k) => (
              <div key={n} aria-hidden>
                {k > 0 && <em>{L.and}</em>}
                {(hi || long ? [n] : graphemes(n)).map((g, i) => (
                  <span
                    key={i}
                    style={{ '--r': `${i % 2 ? 3 : -3}deg`, animationDelay: `${i * -0.4}s` } as CSSProperties}
                  >
                    {g}
                  </span>
                ))}
              </div>
            ))}
          </h1>
          <p className="badge">{age && !r.b ? L.turns(age) : r.does}</p>
          {main && (
            <p className="date">
              {main.when.weekday}, {main.when.d} {main.when.month}
            </p>
          )}
        </div>
        <Friend
          who="giraffe"
          style={{ width: 'min(41vw,31svh)', left: 'max(3%,calc(50% - 430px))', bottom: '19svh', zIndex: 2 }}
        />
        <Friend
          who="toucan"
          style={{ width: 'min(29vw,20svh)', right: 'max(5%,calc(50% - 440px))', bottom: '29svh', zIndex: 2 }}
        />
        <Friend
          who="elephant"
          style={{ width: 'min(52vw,35svh)', left: 'calc(50% - min(12vw,9svh))', bottom: '9svh', zIndex: 3 }}
        />
        <Friend
          who="tiger"
          style={{ width: 'min(42vw,29svh)', left: 'max(2%,calc(50% - 330px))', bottom: '6svh', zIndex: 4 }}
        />
        <Leaf
          o="0 100%"
          style={{ width: 'min(58vw,42svh)', left: 'max(-24%,-110px)', bottom: '19svh', rotate: '38deg', zIndex: 1 }}
        >
          <Monstera />
        </Leaf>
        <Leaf
          o="100% 100%"
          style={{ width: 'min(40vw,28svh)', right: 'max(-13%,-60px)', bottom: '26svh', rotate: '-34deg', zIndex: 1 }}
        >
          <Banana />
        </Leaf>
        <Leaf
          style={{ width: 'min(60vw,340px)', left: 'max(-24%,-90px)', bottom: '-4svh', rotate: '12deg', zIndex: 6 }}
        >
          <Fern />
        </Leaf>
        <Leaf
          style={{ width: 'min(56vw,320px)', right: 'max(-22%,-90px)', bottom: '-3svh', rotate: '-12deg', zIndex: 6 }}
        >
          <Monstera a="#0d7a4f" b="#0a5f42" />
        </Leaf>
        <div className="bot" aria-hidden style={{ height: '16svh', zIndex: 5 }}>
          <Bush />
        </div>
        <p className="tap">
          <span>{t('Tap a friend', 'किसी दोस्त को छूइए')}</span>
        </p>
      </header>
      {(r.says || r.hosts) && (
        <section
          className="clr on"
          style={{ '--g': '#8fdc6a', paddingTop: 50, paddingBottom: 70, zIndex: 1 } as CSSProperties}
        >
          <div style={{ position: 'relative', width: 'min(88vw,520px)', margin: '0 auto' }}>
            <div className="bubble">
              <p style={{ fontSize: 25, fontWeight: 700, lineHeight: 1.3, textAlign: 'center' }}>{r.says}</p>
              {r.hosts && (
                <p style={{ textAlign: 'center' }}>
                  {L.from} {r.hosts}
                </p>
              )}
            </div>
            <Friend who="monkey" style={{ position: 'relative', width: 120, marginTop: 14 }} />
          </div>
        </section>
      )}
      {pairs.map((q, k) => (
        <div className="pair" key={k}>
          {q.map((f, i) => (
            <Clearing key={f.id} f={f} r={r} i={k * 2 + i} />
          ))}
        </div>
      ))}
      {r.story.length > 0 && (
        <section className="tale">
          {r.story.map((s) => (
            <div className="bubble" key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </section>
      )}
      {r.photos.length > 0 && (
        <section className="pics" aria-label={L.photos} style={r.story.length ? undefined : { paddingTop: 80 }}>
          {r.photos.map((u, i) => (
            <figure
              key={u}
              style={
                {
                  '--k': ['#ffd23f', '#ff7a59', '#17a05d', '#ff86ab'][i % 4],
                  animationDelay: `${i * -1.4}s`,
                } as CSSProperties
              }
            >
              <img src={u} alt="" loading={flat ? 'eager' : 'lazy'} />
              <div className="fl" aria-hidden>
                <Flower
                  a={['#ff6b8f', '#fff6e0', '#ffd23f', '#8f6be8'][i % 4]}
                  b={i % 4 === 2 ? '#ff7a59' : '#ffd23f'}
                />
              </div>
            </figure>
          ))}
        </section>
      )}
      <section className="ask" style={{ zIndex: 10 }}>
        <div className="in">
          <div style={{ position: 'absolute', width: '40%', left: '30%', bottom: 'calc(100% - 22px)', zIndex: 3 }}>
            <Friend who="croc" paws style={{ position: 'relative', width: '100%' }} />
          </div>
          <h2>{L.reply}</h2>
          <Rsvp
            look={{
              accent: '#d8344f',
              onAccent: '#fff',
              ink: DEEP,
              paper: PAPER,
              line: '#e6d3a4',
              font: "'Baloo 2', sans-serif",
              radius: '0 0 24px 24px',
            }}
          />
        </div>
      </section>
      <footer className="bye full">
        <svg className="bunt" viewBox="0 0 800 60" preserveAspectRatio="xMidYMin slice" aria-hidden>
          <path d="M0 4Q200 44 400 8T800 6" stroke={PAPER} strokeWidth="4" fill="none" />
          {Array.from({ length: 17 }, (_, i) => {
            const x = 10 + i * 48,
              y = x < 400 ? 6 + Math.sin((x / 400) * Math.PI) * 20 : 8 - Math.sin(((x - 400) / 400) * Math.PI) * 3
            return (
              <path key={i} d={`M${x} ${y}h34l-17 32z`} fill={['#ff7a59', '#ffd23f', '#ff86ab', '#7fdcf5'][i % 4]} />
            )
          })}
        </svg>
        <h2>{age && !r.b ? t(`${r.a} is ${age}!`, `${r.a} ${age} के!`) : t('See you in the jungle', 'जंगल में मिलते हैं')}</h2>
        <p>{left && left.days > 0 ? t(`${left.days} sleeps to go`, `${left.days} रातें बाकी`) : L.done}</p>
        <div className="crowd">
          <Friend hat who="giraffe" style={{ width: '40%', left: '30%', bottom: '38%' }} />
          <Friend hat who="toucan" style={{ width: '25%', left: '3%', bottom: '42%' }} />
          <Friend hat who="sloth" style={{ width: '27%', right: '1%', bottom: '40%' }} />
          <Friend hat who="elephant" style={{ width: '42%', left: '-3%', bottom: '14%' }} />
          <Friend hat who="monkey" style={{ width: '34%', right: '-1%', bottom: '14%' }} />
          <Friend hat who="lion" style={{ width: '37%', left: '32%', bottom: '15%' }} />
          <Friend hat who="croc" style={{ width: '32%', left: '10%', bottom: '8%' }} />
          <Friend hat who="tiger" style={{ width: '34%', left: '54%', bottom: '8%' }} />
        </div>
        <div className="bot" aria-hidden style={{ height: '12%', zIndex: 5 }}>
          <Bush />
        </div>
      </footer>
    </main>
  )
}
