import '@/fonts/yatra-one.css'
import '@/fonts/cabin.css'
import '@/fonts/hind.css'
import { useRef, type CSSProperties } from 'react'
import { read, Reveal, Rsvp, useCountdown, useScrub, useStill, type FnView, type WorldProps, wordFit } from '../kit'
import { Day, Facts, FACTS_CSS, letters, range, Seen, type R } from '../_shared/sections'
import { Clock, HOURS, hourOf, Mist, Scene, Sky, Train, Trunk, Viaduct } from './art'

/** The train comes in, slows at the platform, and leaves, all under the finger. */
function useTrain(back: boolean, from = 0) {
  const t = useRef<HTMLDivElement>(null)
  const ref = useScrub<HTMLElement>('pass', (p) => {
    const el = t.current
    if (!el) return
    const s = Math.max(-1.25, Math.min(1.25, (p - 0.46 - from) / 0.4)),
      x = (s * s * s * 0.78 + s * 0.22) * 100
    el.style.setProperty('--x', `${((back ? -x : x) * 1.15).toFixed(2)}vw`)
    el.style.setProperty('--w', `${(x * 14).toFixed(0)}deg`)
  })
  return [ref, t] as const
}
const Rail = () => (
  <div className="rail" aria-hidden="true">
    <i />
    <i />
  </div>
)

function Station({ f, r, i, next }: { f: FnView; r: R; i: number; next: string }) {
  const h = hourOf(f.time, i),
    back = i % 2 === 1,
    [ref, t] = useTrain(back)
  return (
    <section
      ref={ref}
      className={`stn ${back ? 'back' : ''}`}
      style={{ '--g': h.ground, '--d': h.deep, background: h.ground } as CSSProperties}
    >
      <div className="view">
        <Scene kind={f.kind} h={h} id={f.id} seed={i * 7 + 3} />
        <div className="post">
          <i />
          <i />
          <div className="name">
            <h2 style={{ '--n': letters(f.title) } as CSSProperties}>{f.title}</h2>
          </div>
        </div>
        <Rail />
        <div className="run" ref={t}>
          <Train />
        </div>
      </div>
      <div className="plat">
        <div className="edge" aria-hidden="true" />
        <div className="info">
          <div className="hang">
            <Clock t={f.time} />
            {f.at && <p>{f.at}</p>}
            {f.was?.time && (
              <p className="wt">
                {r.L.changed}, {r.L.was} <del>{f.was.time}</del>
              </p>
            )}
          </div>
          <Reveal className="board">
            <p className="dt">
              <span>{f.when.weekday}</span>
              <b>
                <Day f={f} />
              </b>
            </p>
            {f.was?.date && (
              <p>
                {r.L.changed}, {r.L.was} <del>{f.was.date}</del>
              </p>
            )}
            <Facts f={f} r={r} skip="day at" />
          </Reveal>
        </div>
      </div>
      <Mist c={next} />
    </section>
  )
}

export default function ToyTrain({ invite }: WorldProps) {
  const r = read(invite),
    still = useStill(),
    { L, l } = r,
    T = (en: string, hi: string) => (l === 'hi' ? hi : en),
    left = useCountdown(r.main),
    [hero, ht] = useTrain(false, 0.06),
    [end, et] = useTrain(true),
    n = letters(r.a, r.b)
  const sky = (i: number) =>
    r.fns[i] ? hourOf(r.fns[i].time, i).sky[0] : r.story.length || r.photos.length ? '#f5e8cb' : HOURS.night.sky[0]
  return (
    <main className={`w-toy-train ${r.hi ? 'hi' : ''} ${still ? 'still' : ''}`} lang={l}>
      <style>{CSS}</style>
      <section className="hero" ref={hero}>
        <svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMax slice" className="hsky" aria-hidden="true">
          <Sky h={HOURS.dawn} id="hero" seed={6} />
        </svg>
        {r.invocation && <p className="inv">{r.invocation}</p>}
        <div className="cross">
          <div className="run" ref={ht}>
            <Train />
          </div>
          <Rail />
          <Viaduct h={HOURS.dawn} />
        </div>
        <div className="fore">
          <div className="post big">
            <i />
            <i />
            <div className="name">
              <h1 style={{ '--n': n } as CSSProperties}>
                <span>{r.a}</span>
                {r.b && (
                  <>
                    <em>{T('to', 'से')}</em>
                    <span>{r.b}</span>
                  </>
                )}
              </h1>
              <p className="one">
                {r.b ? T('A one-way ticket', 'एक तरफ़ा सफ़र, उम्र भर का') : r.age ? L.turns(r.age) : r.main.title}
              </p>
            </div>
          </div>
          <p className="dep">
            <span>{r.main.when.weekday}</span>{' '}
            <b>
              <Day f={r.main} />
            </b>
            {r.main.place && <span>{r.main.place}</span>}
          </p>
        </div>
        <Mist c="#f5e8cb" />
      </section>
      <section className="you">
        <Trunk />
        <Seen className="tag-w">
          <div className="tag">
            <i aria-hidden="true" />
            <p className="d">{r.to ? L.dear : T('All aboard', 'सब चढ़िए')}</p>
            <h2 style={wordFit(r.to, 0.595, 96, 8.6, 12)}>
              {r.to || T('you are coming with us', 'आप भी साथ चल रहे हैं')}
            </h2>
            {r.says && <p>{r.says}</p>}
            {r.hosts && (
              <p className="by">
                {L.from}
                <br />
                <b>{r.hosts}</b>
              </p>
            )}
          </div>
        </Seen>
        <Mist c={sky(0)} />
      </section>
      {r.fns.map((f, i) => (
        <Station key={f.id} f={f} r={r} i={i} next={sky(i + 1)} />
      ))}
      {(r.story.length > 0 || r.photos.length > 0) && (
        <section className="way">
          {r.story.length > 0 && (
            <div className="stones">
              {r.story.map((s, i) => (
                <Reveal
                  key={i}
                  delay={i * 80}
                  className="stone"
                  style={{ '--cap': `${Math.max(78, 28 + 27 * Math.ceil(s.title.length / 16))}px` } as CSSProperties}
                >
                  <b>{s.title}</b>
                  <p>{s.text}</p>
                </Reveal>
              ))}
            </div>
          )}
          {r.photos.length > 0 && (
            <div className="coach">
              <div className="roof" />
              <div className={`wins c${Math.min(3, r.photos.length)}`}>
                {r.photos.map((p, i) => (
                  <Reveal key={p + i} kind="fade" className="wn">
                    <img src={p} alt="" loading={still ? 'eager' : 'lazy'} />
                  </Reveal>
                ))}
              </div>
              <div className="belly" />
              {
                <div className="wls" aria-hidden="true">
                  {range(4).map((i) => (
                    <i key={i} />
                  ))}
                </div>
              }
              <Rail />
            </div>
          )}
          <Mist c={HOURS.night.sky[0]} />
        </section>
      )}
      <section className="last" ref={end}>
        <svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMax slice" className="hsky" aria-hidden="true">
          <Sky h={HOURS.night} id="last" seed={11} />
        </svg>
        <div className="house">
          <div className="gable" aria-hidden="true" />
          <div className="room">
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
                accent: '#A32A2A',
                onAccent: '#fff',
                ink: '#20222c',
                paper: '#FFF8E6',
                line: '#d9c396',
                font: r.hi ? "'Hind',sans-serif" : "'Cabin',sans-serif",
                radius: '8px',
              }}
            />
          </div>
        </div>
        <div className="bye">
          <div className="run" ref={et}>
            <Train />
          </div>
          <Rail />
          <div className="post">
            <i />
            <i />
            <div className="name">
              <p className="fin" style={{ '--n': n } as CSSProperties}>
                {r.a}
                {r.b && (
                  <>
                    {' '}
                    <span style={{ whiteSpace: 'nowrap' }}>
                      {T('&', 'संग')} {r.b}
                    </span>
                  </>
                )}
              </p>
              <p className="one">
                {r.main.when.long}
                {r.hashtag && (
                  <>
                    <br />#{r.hashtag}
                  </>
                )}
              </p>
            </div>
          </div>
          <p className="hap">{T('Next stop, happily ever after', 'अगला स्टेशन, ज़िंदगी भर की ख़ुशी')}</p>
        </div>
      </section>
    </main>
  )
}

const CSS = (
  FACTS_CSS +
  `
&{background:#f5e8cb;color:#20222c;font:400 18px/1.5 'Cabin',sans-serif;overflow:clip;--tw:clamp(560px,150vw,860px)}&.hi{font-family:'Hind',sans-serif}
& p,& h1,& h2{margin:0;font-weight:400}& h1,& h2,& .fin,& .dt b,& .dep b,& .one,& .hap{font-family:'Yatra One',serif}
& section{position:relative}
& .hero{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-end;overflow:clip;background:#8fa9d6}&.still .hero{min-height:860px}
& .hsky{position:absolute;inset:0;width:100%;height:78%}& .hero .hsky{height:66%}
& .inv{position:absolute;top:18px;left:0;right:0;text-align:center;font-size:18px;color:#20222c;font-weight:600}
& .cross{position:relative;margin-top:24svh}&.still .cross{margin-top:220px}& .via{display:block;width:100%;height:clamp(150px,25svh,240px)}
& .run{position:absolute;left:50%;bottom:0;width:var(--tw);margin-left:calc(var(--tw)/-2);transform:translate3d(var(--x,0),0,0);will-change:transform;z-index:2}& .cross .run{left:auto;right:4vw;margin-left:0;bottom:auto;top:0;margin-top:calc(var(--tw)*-.16)}
& .train{display:block;width:100%;overflow:visible}& .back .train,& .bye .train{transform:scaleX(-1)}& .wh{transform:rotate(var(--w,0deg))}
& .puffs{fill:#fff;opacity:.92}& .puffs g{animation:tt-puff 2.8s linear infinite;transform-origin:800px 26px;opacity:0}@keyframes tt-puff{0%{transform:scale(.4);opacity:0}15%{opacity:.95}100%{transform:translate(-150px,-74px) scale(2.7);opacity:0}}
& .rail{position:relative;height:13px;z-index:1;background:repeating-linear-gradient(90deg,#5a3626 0 11px,#0000 11px 27px) 0 5px/100% 8px no-repeat}& .rail i{position:absolute;left:0;right:0;top:2px;height:4px;background:#cfd3de}& .rail i+i{top:0;height:2px;background:#fff8}& .cross .rail{height:9px;margin-bottom:-1px;background:none}
& .fore{position:relative;background:linear-gradient(#4f7a86,#24514f 46%);padding:0 14px 118px;text-align:center;z-index:3}
& .post{position:relative;width:min(100%,560px);margin:0 auto;padding-bottom:40px}& .post>i{position:absolute;bottom:0;top:14px;width:13px;background:linear-gradient(90deg,#fff,#c9ccd6);left:17%}& .post>i+i{left:auto;right:17%}
& .name{position:relative;background:#ffce2e;color:#161616;border:5px solid #161616;outline:5px solid #ffce2e;border-radius:12px;padding:16px 10px 12px;text-align:center;box-shadow:0 14px 26px #0005}& .post.big{margin-top:-46px}
& h1{display:flex;flex-direction:column;align-items:center;line-height:.98;font-size:min(calc(78vw/(var(--n)*.58)),96px)}& h1 span{display:block}& h1 em{display:inline-flex;align-items:center;gap:12px;font:400 20px/1 'Yatra One';margin:3px 0 5px}& h1 em::before,& h1 em::after{content:'';width:44px;border-top:3px solid}&.hi h1{line-height:1.22}&.hi h1 em{margin:0}
& .one{font-size:20px;line-height:1.3;border-top:3px solid;margin-top:10px!important;padding-top:7px}
& .dep{color:#fff8e6;font-size:19px;display:flex;flex-direction:column;line-height:1.35}& .dep b{font-weight:400;font-size:33px;color:#ffdb6b;line-height:1.15}
& .mist{position:absolute;left:0;bottom:-1px;width:100%;height:clamp(70px,11vw,130px);z-index:5;display:block}
& .you{padding:34px 18px 150px;display:flex;flex-direction:column;align-items:center}& .trunk{width:min(76vw,330px);position:relative;z-index:2}
& .tag-w{width:min(100%,440px);margin-top:-22px;perspective:900px}& .tag{position:relative;background:#fff8e6;border:2px solid #b98f4e;padding:46px 22px 24px;text-align:center;clip-path:polygon(16% 0,84% 0,100% 46px,100% 100%,0 100%,0 46px);transform:rotate(-7deg) translateY(-20px);transform-origin:50% 0;transition:transform 1.6s cubic-bezier(.3,1.7,.4,1)}& .on .tag{transform:rotate(-1.5deg)}
& .tag>i{position:absolute;left:50%;top:12px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#2f6f6a;box-shadow:0 0 0 5px #a32a2a}& .tag .d{font-size:18px;color:#a32a2a;font-weight:600}& .tag h2{font-size:clamp(31px,8.6vw,42px);line-height:1.16;margin-bottom:10px}& .tag .by{margin-top:12px;border-top:2px dashed #b98f4e;padding-top:10px}
& .view{position:relative;height:clamp(400px,62svh,640px);overflow:clip}&.still .view{height:540px}& .scene{position:absolute;inset:0;width:100%;height:100%}
& .view .rail{position:absolute;left:0;right:0;bottom:0;z-index:3}& .view .rail::before{content:'';position:absolute;left:0;right:0;top:4px;height:22px;background:#8d7a6b;z-index:-1}
& .view .run{bottom:7px;z-index:4}
& .view .post{position:absolute;left:50%;translate:-50% 0;top:5%;width:min(88vw,620px);padding-bottom:0;z-index:2}& .view .post>i{top:0;bottom:-60px;display:none}& .stn h2{font-size:min(calc(76vw/(var(--n)*.6)),92px);line-height:1.06}&.hi .stn h2{line-height:1.3;font-size:min(calc(76vw/(var(--n)*.68)),92px)}
& .plat{position:relative;background:var(--g);color:#fff8e6;padding:0 18px clamp(110px,12vw,150px);z-index:4}
& .edge{height:30px;margin:0 -18px;background:linear-gradient(#e9dcc0 0 9px,#ffce2e 9px 15px,#0000 15px),repeating-linear-gradient(90deg,#b98767 0 34px,#9a6a4e 34px 36px)}
& .info{display:flex;gap:18px;max-width:940px;margin:0 auto;align-items:flex-start}& .hang{flex:none;width:92px;text-align:center;font-size:20px;font-weight:700;line-height:1.2;margin-top:-4px}& .clk{width:100%}& .wt{font-size:15px;font-weight:400}
& .board{flex:1;padding-top:22px;min-width:0}& .dt{font-size:20px;line-height:1.2}& .dt b{display:block;font-weight:400;font-size:clamp(33px,9vw,56px);color:#ffdb6b;line-height:1.15}
& .fx-place{font-size:22px;line-height:1.25}& .fx-addr,& .fx-dress,& .fx-note{font-size:18px}& .fx-go{margin-left:-110px}& .fx-go a{border-radius:8px;flex:1;background:#fff8e6;color:#20222c;font-weight:600;border:0;white-space:nowrap}& .fx-no{background:#a32a2a;border-color:#fff}
& .way{padding:50px 16px 170px}& .stones{display:grid;gap:26px;max-width:1080px;margin:0 auto 80px;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));align-items:end}& .stone{background:linear-gradient(#ffce2e 0 var(--cap,78px),#fff var(--cap,78px));border-radius:120px 120px 6px 6px;padding:28px 26px 26px;text-align:center;box-shadow:inset 0 0 0 4px #20222c22,0 16px 0 -8px #b9a27a}& .stone b{display:block;font:400 24px/1.1 'Yatra One';min-height:calc(var(--cap,78px) - 28px);display:grid;place-items:center;padding:0 24px}& .stone p{margin-top:16px;font-size:18px}
& .coach{max-width:1180px;margin:0 auto}& .roof{height:40px;background:#8c9bad;border-radius:60px 60px 0 0;margin:0 8px}& .wins{background:#1f5fa8;border-block:12px solid #f3e6c4;padding:22px 16px;display:grid;grid-template-columns:repeat(2,1fr);gap:16px}& .wins.c1{grid-template-columns:1fr}& .wn{border:6px solid #f3e6c4;border-radius:14px;overflow:hidden;background:#27384f;box-shadow:0 0 0 3px #17498a}& .wn img{width:100%;aspect-ratio:1;object-fit:cover;display:block}& .belly{height:34px;background:#17498a;border-bottom:8px solid #20222c}& .wls{display:flex;justify-content:space-around;height:36px;margin-bottom:-2px}& .wls i{width:52px;height:52px;margin-top:-14px;border-radius:50%;background:radial-gradient(#c9ccd6 0 9px,#a32a2a 10px 17px,#20222c 18px)}
& .last{background:#0a1030;padding:90px 16px 0;overflow:clip}& .last .hsky{height:100%}
& .house{position:relative;max-width:560px;margin:0 auto}& .gable{height:92px;margin:0 -10px;background:#b8503c;clip-path:polygon(12% 0,88% 0,100% 100%,0 100%);background-image:repeating-linear-gradient(0deg,#0000 0 14px,#8a3526 14px 17px)}& .room{background:#ffe3a3;background-image:linear-gradient(#0003,#0000 34px);color:#20222c;padding:36px 14px 30px;text-align:center;box-shadow:0 0 90px #ffcf4d66}& .left{font-size:18px;font-weight:600}& .left b{font:400 38px/1 'Yatra One';color:#a32a2a;margin-left:5px}& .room h2{font-size:clamp(35px,9.6vw,52px);line-height:1.15;margin:8px 0 18px}
& .bye{position:relative;margin:0 -16px;padding-top:210px;text-align:center;color:#fff8e6;padding-bottom:50px}& .bye::before{content:'';position:absolute;inset:0 0 auto;height:30px;background:linear-gradient(#e9dcc0 0 9px,#ffce2e 9px 15px,#0000 15px),repeating-linear-gradient(90deg,#b98767 0 34px,#9a6a4e 34px 36px)}& .bye .run{bottom:auto;top:calc(216px - var(--tw)*.163)}& .bye::after{content:'';position:absolute;inset:30px 0 0;background:linear-gradient(#111a3f,#0b1230);z-index:0}& .bye .rail{z-index:1}& .bye .post{z-index:2;margin:44px auto 0;width:min(88vw,620px)}& .fin{font-size:min(calc(74vw/(var(--n)*.6)),64px);line-height:1.1}& .hap{position:relative;z-index:2;margin-top:16px!important;font-size:24px;line-height:1.3;padding:0 20px;color:#ffdb6b}
@media(min-width:760px){&{--tw:clamp(860px,78vw,1240px)}& .post.big{width:min(74vw,860px)}& .post.big h1{font-size:min(calc(56vw/(var(--n)*.6)),17svh,130px);display:flex;flex-direction:column;align-items:center}& .stn .info{gap:40px}& .hang{width:150px;font-size:26px}& .fx-go{margin-left:0;max-width:420px}& .wins:not(.c1):not(.c2){grid-template-columns:repeat(3,1fr)}& .dep{flex-direction:row;justify-content:center;align-items:baseline;gap:22px}& .fore{padding-bottom:150px}& .hsky{height:84%}& .cross{margin-top:20svh}& .cross .run{right:auto;left:50%;margin-left:calc(var(--tw)/-2)}}@media(min-width:1000px){& .board{display:grid;grid-template-columns:auto 1fr;gap:0 56px}& .board .fx-place{margin-top:0!important}}
@media(min-aspect-ratio:12/10) and (min-width:760px){& .post.big h1{flex-direction:row;gap:24px;justify-content:center;font-size:min(calc(33vw/(var(--n)*.6)),112px)}& .post.big{width:auto;max-width:92vw;min-width:560px}& .post.big .name{padding:14px 40px 10px}& .fore{display:flex;flex-direction:column;align-items:center}}
@media(prefers-reduced-motion:reduce){& *{animation:none!important}}&.still *{animation:none!important}
@media(max-height:730px) and (max-aspect-ratio:1/1){& .hero .hsky{height:54%}& .post.big h1{font-size:min(calc(56vw/(var(--n)*.6)),11.5svh)}&.hi .post.big h1{font-size:min(calc(56vw/(var(--n)*.6)),9.5svh);line-height:1.12}&.hi .post.big .one{padding-block:4px}}
`
)
  .replaceAll('&', '.w-toy-train')
  .replace(/(^|\})\.fx/g, '$1.w-toy-train .fx')
