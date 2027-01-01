/** Hills, a narrow-gauge steam engine, and what grows beside the line at each station. */
import { range, rng } from '../_shared/sections'
export interface Hour {
  sky: [string, string, string]
  far: string
  mid: string
  near: string
  tree: string
  ground: string
  deep: string
  night: boolean
}
export const HOURS: Record<'dawn' | 'day' | 'dusk' | 'night', Hour> = {
  dawn: {
    sky: ['#8fa9d6', '#f6b99a', '#ffe7bf'],
    far: '#a99bc8',
    mid: '#7f86b4',
    near: '#4f7a86',
    tree: '#2f5a5e',
    ground: '#24514f',
    deep: '#1a403f',
    night: false,
  },
  day: {
    sky: ['#58b4dc', '#a9dcea', '#f2f7dd'],
    far: '#8fbfd0',
    mid: '#67a59c',
    near: '#3f8a63',
    tree: '#1f5d45',
    ground: '#1d5a43',
    deep: '#154634',
    night: false,
  },
  dusk: {
    sky: ['#5a4a8c', '#e56a54', '#ffc977'],
    far: '#b0607e',
    mid: '#7d4a78',
    near: '#543a66',
    tree: '#33264f',
    ground: '#33264f',
    deep: '#271c40',
    night: false,
  },
  night: {
    sky: ['#0a1030', '#1d2a60', '#46508f'],
    far: '#2f3a78',
    mid: '#222c60',
    near: '#1a2450',
    tree: '#0f1738',
    ground: '#111a3f',
    deep: '#0b1230',
    night: true,
  },
}
export const hourOf = (t?: string, i = 0): Hour => {
  if (!t) return [HOURS.day, HOURS.dusk, HOURS.night][i % 3]
  const h = +t.split(':')[0]
  return h < 5 ? HOURS.night : h < 8 ? HOURS.dawn : h < 16 ? HOURS.day : h < 19 ? HOURS.dusk : HOURS.night
}
const ridge = (seed: number, y: number, amp: number, n: number, sharp = false) => {
  const q = rng(seed),
    p = range(n + 1).map((i) => [(i / n) * 1400 - 100, y - q() * amp * (i % 2 ? 1 : 0.35)])
  return (
    `M-100 600V${p[0][1]}` +
    (sharp
      ? p.map(([x, v]) => `L${x.toFixed(0)} ${v.toFixed(0)}`).join('')
      : p
          .slice(1)
          .map(([x, v], i) => {
            const [a, b] = p[i],
              m = (a + x) / 2
            return `C${m.toFixed(0)} ${b.toFixed(0)} ${m.toFixed(0)} ${v.toFixed(0)} ${x.toFixed(0)} ${v.toFixed(0)}`
          })
          .join('')) +
    'V600Z'
  )
}
const Pine = ({ x, y, s, f }: { x: number; y: number; s: number; f: string }) => (
  <path
    fill={f}
    transform={`translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})`}
    d="M-3 0V-14H-30L-12-40H-24L-8-66H-17L0-104L17-66H8L24-40H12L30-14H3V0Z"
  />
)
const Pines = ({
  seed,
  n,
  y,
  dy,
  s,
  f,
  clear,
}: {
  seed: number
  n: number
  y: number
  dy: number
  s: number
  f: string
  clear?: boolean
}) => {
  const q = rng(seed)
  return (
    <g>
      {range(n).map((i) => {
        const x = (i + q() * 0.8) * (1300 / n) - 50,
          v = y + q() * dy,
          z = s * (0.6 + q() * 0.7)
        return clear && x > 300 && x < 900 ? null : <Pine key={i} x={x} y={v} s={z} f={f} />
      })}
    </g>
  )
}
export const Sky = ({ h, id, seed = 1 }: { h: Hour; id: string; seed?: number }) => {
  const q = rng(seed * 91 + 5)
  return (
    <>
      <defs>
        <linearGradient id={`tt${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={h.sky[0]} />
          <stop offset=".55" stopColor={h.sky[1]} />
          <stop offset="1" stopColor={h.sky[2]} />
        </linearGradient>
      </defs>
      <rect x="-100" y="-400" width="1400" height="420" fill={h.sky[0]} />
      <rect x="-100" width="1400" height="560" fill={`url(#tt${id})`} />
      {h.night ? (
        <g fill="#fff8dc">
          {range(70).map((i) => (
            <circle key={i} cx={q() * 1200} cy={q() * 300} r={0.8 + q() * 1.8} opacity={0.4 + q() * 0.6} />
          ))}
          <circle cx="780" cy="86" r="34" fill="#fff3cf" />
          <circle cx="794" cy="78" r="31" fill={h.sky[0]} />
        </g>
      ) : (
        <g>
          <circle cx={h === HOURS.day ? 440 : 760} cy={h === HOURS.day ? 80 : 210} r="46" fill="#fff6d2" />
          <circle
            cx={h === HOURS.day ? 440 : 760}
            cy={h === HOURS.day ? 80 : 210}
            r="78"
            fill="#fff6d2"
            opacity=".28"
          />
        </g>
      )}
      <path d={ridge(seed + 3, 250, 170, 13, true)} fill={h.far} />
      <path
        d={ridge(seed + 3, 250, 170, 13, true)}
        fill="none"
        stroke={h.night ? '#8a96d8' : '#fff'}
        strokeWidth="5"
        opacity=".5"
        strokeLinejoin="round"
      />
      <path d={ridge(seed + 9, 320, 130, 9)} fill={h.mid} />
    </>
  )
}
const lights = (y: number, sag: number, night: boolean, c = ['#ffcf4d', '#ff7a59', '#8be0c4']) => (
  <g>
    <path d={`M-20 ${y}Q300 ${y + sag} 600 ${y}T1220 ${y}`} fill="none" stroke="#2a1c2c" strokeWidth="2" />
    {range(44).map((i) => {
      const t = i / 43,
        x = -20 + 1240 * t,
        u = x < 600 ? (x + 20) / 620 : (x - 600) / 620,
        v = y + (x < 600 ? 1 : -1) * sag * 2 * u * (1 - u)
      return night ? (
        <g key={i}>
          <circle cx={x} cy={v + 7} r="10" fill={c[i % 3]} opacity=".28" />
          <circle cx={x} cy={v + 7} r="4.5" fill="#fff3c4" />
        </g>
      ) : (
        <path key={i} d={`M${x - 11} ${v}h22l-11 22z`} fill={c[i % 3]} />
      )
    })}
  </g>
)
const Folk = ({ x, y, c, d, s = 1, up }: { x: number; y: number; c: string; d: string; s?: number; up?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-12 0L-8-34C-10-46 10-46 8-34L12 0Z" fill={c} />
    <circle cy="-52" r="8" fill="#a5643c" />
    <path d="M-9-53C-9-66 9-66 9-53L6-57H-6Z" fill={d} />
    {up ? (
      <path d="M-7-38L-20-60M7-38L20-60" stroke={c} strokeWidth="5" strokeLinecap="round" />
    ) : (
      <path d="M-8-36L-13-16M8-36L13-16" stroke={c} strokeWidth="5" strokeLinecap="round" />
    )}
  </g>
)
/** The hillside behind each platform says which function it is. */
export function Scene({ kind, h, id, seed }: { kind: string; h: Hour; id: string; seed: number }) {
  const q = rng(seed * 17 + 3)
  return (
    <svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMax slice" className="scene" aria-hidden="true">
      <Sky h={h} id={id} seed={seed} />
      <path d={ridge(seed + 20, 400, 90, 7)} fill={h.near} />
      <Pines seed={seed + 2} n={26} y={330} dy={60} s={0.62} f={h.tree} />
      {kind === 'mehendi' && (
        <g>
          {range(8).map((r) => (
            <path
              key={r}
              d={`M-40 ${380 + r * 24}C260 ${330 + r * 26} 700 ${430 + r * 18} 1240 ${360 + r * 26}`}
              fill="none"
              stroke={r % 2 ? (h.night ? '#1f5a45' : '#4fa05a') : h.night ? '#17473a' : '#2f7d46'}
              strokeWidth="25"
              strokeLinecap="round"
              strokeDasharray="34 3"
            />
          ))}
          {[
            [420, 420],
            [560, 448],
            [700, 432],
            [840, 440],
            [300, 410],
          ].map(([x, y], i) => (
            <g key={x}>
              <Folk x={x} y={y} c={['#e4574c', '#f2b233', '#d94f8a', '#f6efe0', '#3a8fb7'][i]} d="#fff1d0" s={0.9} />
              <path d={`M${x + 8} ${y - 36}q18 4 16 26q-14 4-20-6z`} fill="#c98b45" />
            </g>
          ))}
        </g>
      )}
      {(kind === 'haldi' || kind === 'godhbharai') && (
        <g>
          {range(7).map((r) => (
            <path
              key={r}
              d={`M-40 ${372 + r * 28}Q300 ${342 + r * 28} 600 ${376 + r * 27}T1240 ${362 + r * 28}V600H-40Z`}
              fill={r % 2 ? '#f2b21f' : '#ffd047'}
            />
          ))}
          <g fill="#e07b12">
            {range(190).map((i) => (
              <circle key={i} cx={q() * 1200} cy={376 + q() * 160} r={2.5 + q() * 4.5} />
            ))}
          </g>
          {lights(250, 90, h.night, ['#ffcf4d', '#ff8a1f', '#fff1c4'])}
          <Folk x={450} y={424} c="#fff6dc" d="#3a1c12" up />
          <Folk x={500} y={430} c="#ff8a1f" d="#3a1c12" />
          <Folk x={720} y={428} c="#fff" d="#3a1c12" up />
          <Folk x={768} y={434} c="#e4574c" d="#3a1c12" />
        </g>
      )}
      {(kind === 'sangeet' || kind === 'party' || kind === 'cocktail') && (
        <g>
          {range(5).map((i) => (
            <path
              key={i}
              d={`M${200 + i * 200} 400L${120 + i * 200} -60H${280 + i * 200}Z`}
              fill={['#ffcf4d', '#ff6f91', '#7fe0d0'][i % 3]}
              opacity=".2"
            />
          ))}
          {lights(170, 110, true)}
          {lights(214, 90, true, ['#ff6f91', '#ffcf4d', '#7fe0d0'])}
          <path d="M330 420H870V440H330Z" fill="#7a2f52" />
          {range(7).map((i) => (
            <Folk
              key={i}
              x={390 + i * 70}
              y={420}
              c={['#ff6f91', '#ffcf4d', '#3fb8a8', '#f6efe0', '#ff8a4c', '#b48cff', '#ffcf4d'][i]}
              d="#22132e"
              s={1.05}
              up={i % 2 === 0}
            />
          ))}
          <g transform="translate(610 404)">
            <ellipse rx="26" ry="15" fill="#b4562a" />
            <path d="M-26 0V-2M-18-11L18 11M18-11L-18 11" stroke="#ffe3a3" strokeWidth="2" />
          </g>
        </g>
      )}
      {['reception', 'walima', 'dinner', 'lunch', 'anniversary'].includes(kind) && (
        <g>
          {range(46).map((i) => {
            const x = q() * 1200,
              y = 330 + q() * 100,
              w = 26 + q() * 22
            return (
              <g key={i}>
                <path d={`M${x} ${y}h${w}v34h${-w}z`} fill={h.night ? '#2a3470' : '#e8d6b8'} />
                <path d={`M${x - 5} ${y}l${w / 2 + 5}-17l${w / 2 + 5} 17z`} fill={h.night ? '#1a2250' : '#b8503c'} />
                <rect x={x + 6} y={y + 9} width="7" height="9" fill="#ffd673" />
                <rect x={x + w - 13} y={y + 9} width="7" height="9" fill="#ffd673" />
              </g>
            )
          })}
          {h.night &&
            [
              [420, 110, '#ffcf4d'],
              [690, 160, '#ff6f91'],
              [560, 70, '#8be0c4'],
              [250, 150, '#ff8a4c'],
              [930, 90, '#ffcf4d'],
            ].map(([x, y, c]) => (
              <g key={x} stroke={c as string} strokeWidth="3.5" strokeLinecap="round">
                {range(14).map((k) => {
                  const a = k * 0.4488
                  return (
                    <path
                      key={k}
                      d={`M${+x + 16 * Math.cos(a)} ${+y + 16 * Math.sin(a)}L${+x + 46 * Math.cos(a)} ${+y + 46 * Math.sin(a) + 4}`}
                    />
                  )
                })}
              </g>
            ))}
          {!h.night && lights(240, 90, false)}
        </g>
      )}
      {![
        'mehendi',
        'haldi',
        'godhbharai',
        'sangeet',
        'party',
        'cocktail',
        'reception',
        'walima',
        'dinner',
        'lunch',
        'anniversary',
      ].includes(kind) && (
        <g>
          {lights(190, 100, h.night)}
          <ellipse cx="600" cy="400" rx="250" ry="90" fill="#ffb84d" opacity=".3" />
          <path d="M452 430V268H466V430ZM734 430V268H748V430Z" fill="#7a1f35" />
          <path
            d="M430 276C470 214 540 240 600 196C660 240 730 214 770 276Z"
            fill="#c4243f"
            stroke="#ffd673"
            strokeWidth="5"
          />
          <path
            d="M430 276Q458 308 486 276T542 276T600 276T656 276T714 276T770 276"
            fill="#ff9d2e"
            stroke="#ffd673"
            strokeWidth="4"
          />
          {range(11).map((i) => (
            <g key={i}>
              <circle cx="459" cy={296 + i * 13} r="9" fill={i % 2 ? '#ff9d2e' : '#ffd047'} />
              <circle cx="741" cy={296 + i * 13} r="9" fill={i % 2 ? '#ff9d2e' : '#ffd047'} />
            </g>
          ))}
          <Folk x={560} y={430} c="#f6e3c0" d="#c4243f" s={1.5} />
          <Folk x={632} y={430} c="#d92f4f" d="#ffcf4d" s={1.42} />
          <path d="M420 430H780V448H420Z" fill="#5c1a2c" />
          <Folk x={370} y={436} c="#3fb8a8" d="#22132e" />
          <Folk x={330} y={440} c="#ffcf4d" d="#22132e" up />
          <Folk x={820} y={436} c="#ff8a4c" d="#22132e" up />
          <Folk x={862} y={440} c="#f6efe0" d="#22132e" />
        </g>
      )}
      <Pines seed={seed + 40} n={12} y={478} dy={30} s={1.15} f={h.tree} clear />
    </svg>
  )
}
/** The engine and three coaches, drawn heading right. */
export const Train = () => (
  <svg viewBox="0 0 860 150" className="train" aria-hidden="true">
    <g className="puffs">
      {[0, 1, 2, 3].map((i) => (
        <g key={i} style={{ animationDelay: `${i * -0.7}s` }}>
          <circle cx="800" cy="26" r="15" />
          <circle cx="786" cy="20" r="11" />
        </g>
      ))}
    </g>
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${10 + k * 208} 0)`}>
        <path d="M196 116H212" stroke="#20222c" strokeWidth="6" />
        <path d="M2 46C6 34 14 30 26 30H172C184 30 192 34 196 46Z" fill="#f3e6c4" />
        <rect x="0" y="44" width="198" height="74" rx="4" fill="#1f5fa8" />
        <rect x="0" y="50" width="198" height="42" fill="#f3e6c4" />
        <path d="M0 98H198" stroke="#ffcf4d" strokeWidth="3" />
        {range(5).map((i) => (
          <g key={i}>
            <rect x={10 + i * 38} y="55" width="27" height="31" rx="4" fill="#27384f" />
            {(i + k) % 3 !== 1 && (
              <>
                <circle cx={23 + i * 38} cy="71" r="6.5" fill={['#a5643c', '#c98a5c', '#8a4d2c'][(i + k) % 3]} />
                <path
                  d={`M${14 + i * 38} 86q9.5-14 19 0z`}
                  fill={['#ff6f91', '#ffcf4d', '#3fb8a8', '#ff8a4c'][(i * 2 + k) % 4]}
                />
              </>
            )}
          </g>
        ))}
        <path
          d={range(9)
            .map((i) => `M${i * 22} 46q11 14 22 0`)
            .join('')}
          stroke="#ff9d2e"
          strokeWidth="5"
          fill="none"
          strokeDasharray="1 6"
          strokeLinecap="round"
        />
        {[34, 64, 136, 166].map((x) => (
          <g key={x} className="wh" style={{ transformOrigin: `${x}px 126px` }}>
            <circle cx={x} cy="126" r="12" fill="#20222c" />
            <circle cx={x} cy="126" r="5" fill="#c9ccd6" />
            <path d={`M${x - 10} 126H${x + 10}M${x} 116V136`} stroke="#c9ccd6" strokeWidth="2" />
          </g>
        ))}
      </g>
    ))}
    <g>
      <path d="M638 30H706V42H700V116H640V42H634Z" fill="#17498a" />
      <path d="M630 26H712V36H630Z" fill="#a32a2a" />
      <rect x="650" y="48" width="38" height="30" rx="3" fill="#ffe3a3" />
      <circle cx="672" cy="66" r="8" fill="#a5643c" />
      <path d="M662 60H684L680 53H666Z" fill="#17325c" />
      <rect x="700" y="58" width="112" height="50" rx="8" fill="#1f5fa8" />
      <path d="M724 58V108M756 58V108M786 58V108" stroke="#ffcf4d" strokeWidth="3" />
      <path d="M790 60V34H784V26H816V34H810V60Z" fill="#20222c" />
      <path d="M736 58C736 40 762 40 762 58Z" fill="#d8a53a" />
      <circle cx="812" cy="83" r="23" fill="#20222c" />
      <circle cx="812" cy="83" r="15" fill="#d8a53a" />
      <path d="M820 54H834V68H820Z" fill="#d8a53a" />
      <path d="M834 54L850 48V74L834 68Z" fill="#fff3c4" />
      <path d="M640 108H836L848 132H812V120H640Z" fill="#a32a2a" />
      <g>
        {range(9).map((i) => (
          <circle
            key={i}
            cx={792 + i * 5}
            cy={96 + 16 * Math.sin((i / 8) * Math.PI)}
            r="6"
            fill={i % 2 ? '#ff9d2e' : '#ffd047'}
          />
        ))}
      </g>
      {[664, 706, 748].map((x) => (
        <g key={x} className="wh" style={{ transformOrigin: `${x}px 122px` }}>
          <circle cx={x} cy="122" r="17" fill="#20222c" />
          <circle cx={x} cy="122" r="12" fill="#a32a2a" />
          <path d={`M${x - 15} 122H${x + 15}M${x} 107V137`} stroke="#f3e6c4" strokeWidth="2.5" />
        </g>
      ))}
      <path className="rod" d="M664 128H748" stroke="#c9ccd6" strokeWidth="6" strokeLinecap="round" />
      <circle cx="800" cy="128" r="10" fill="#20222c" />
    </g>
  </svg>
)
export const Clock = ({ t }: { t?: string }) => {
  const [h, m] = (t ?? '10:10').split(':').map(Number)
  return (
    <svg viewBox="0 0 120 150" className="clk" aria-hidden="true">
      <path d="M60 0V30" stroke="#20222c" strokeWidth="7" />
      <circle cx="60" cy="86" r="56" fill="#20222c" />
      <circle cx="60" cy="86" r="47" fill="#fff8e6" />
      {range(12).map((i) => (
        <path
          key={i}
          d="M60 44V52"
          stroke="#20222c"
          strokeWidth={i % 3 ? 2.5 : 5}
          transform={`rotate(${i * 30} 60 86)`}
        />
      ))}
      <path
        d="M60 92V62"
        stroke="#20222c"
        strokeWidth="6.5"
        strokeLinecap="round"
        transform={`rotate(${(h % 12) * 30 + m / 2} 60 86)`}
      />
      <path d="M60 94V50" stroke="#a32a2a" strokeWidth="4" strokeLinecap="round" transform={`rotate(${m * 6} 60 86)`} />
      <circle cx="60" cy="86" r="5" fill="#20222c" />
    </svg>
  )
}
/** a two-storey stone viaduct */
export const Viaduct = ({ h }: { h: Hour }) => (
  <svg viewBox="0 0 1200 230" preserveAspectRatio="xMidYMin slice" className="via" aria-hidden="true">
    <path
      fillRule="evenodd"
      fill="#d9a06a"
      d={
        'M-20 0H1220V230H-20Z' +
        range(14)
          .map((i) => `M${i * 92 - 26} 108V66C${i * 92 - 26} 6 ${i * 92 + 40} 6 ${i * 92 + 40} 66V108Z`)
          .join('') +
        range(14)
          .map((i) => `M${i * 92 - 26} 240V176C${i * 92 - 26} 116 ${i * 92 + 40} 116 ${i * 92 + 40} 176V240Z`)
          .join('')
      }
    />
    <path
      fillRule="evenodd"
      fill="#8a5a4a"
      opacity=".55"
      d={range(14)
        .map(
          (i) =>
            `M${i * 92 + 40} 108V66C${i * 92 + 40} 44 ${i * 92 + 32} 30 ${i * 92 + 22} 24H${i * 92 + 54}V108ZM${i * 92 + 40} 240V176C${i * 92 + 40} 154 ${i * 92 + 32} 140 ${i * 92 + 22} 134H${i * 92 + 54}V240Z`,
        )
        .join('')}
    />
    <path d="M-20 0H1220V9H-20ZM-20 108H1220V117H-20Z" fill="#f0c890" />
    <path d="M-20 26H1220M-20 128H1220" stroke="#a8704a" strokeWidth="2" strokeDasharray="22 6" opacity=".6" />
    <path d="M0 230V206Q200 180 400 214T800 208T1200 200V230Z" fill={h.near} />
  </svg>
)
export const Mist = ({ c }: { c: string }) => (
  <svg viewBox="0 0 1200 130" preserveAspectRatio="xMidYMax slice" className="mist" aria-hidden="true">
    <path
      d="M0 130V74C60 40 110 56 150 74C190 22 280 24 312 66C360 40 410 46 440 76C500 14 600 22 630 68C680 44 730 48 760 78C810 26 900 24 934 70C980 46 1040 50 1066 78C1110 44 1160 50 1200 66V130Z"
      fill={c}
    />
  </svg>
)
export const Trunk = () => (
  <svg viewBox="0 0 300 210" className="trunk" aria-hidden="true">
    <path d="M60 70H240V130H60Z" fill="#b5462f" />
    <path d="M60 82H240M60 118H240" stroke="#7d2a1c" strokeWidth="3" />
    <path d="M88 70V130M212 70V130" stroke="#e8b04a" strokeWidth="11" />
    <path d="M126 70V56H174V70" fill="none" stroke="#5a2a18" strokeWidth="8" />
    <path d="M20 130H280V204H20Z" fill="#2f6f6a" />
    <path d="M20 142H280M20 192H280" stroke="#1d4a47" strokeWidth="3" />
    <path d="M56 130V204M244 130V204" stroke="#c9893c" strokeWidth="13" />
    <rect x="134" y="146" width="32" height="24" rx="3" fill="#e8b04a" />
    <path d="M84 32H216C226 32 230 40 230 50V70H70V50C70 40 74 32 84 32Z" fill="#d8b98a" />
    <path d="M70 52H230" stroke="#9a7748" strokeWidth="4" />
  </svg>
)
