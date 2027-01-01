/** Eight friends, drawn for this jungle. Each has a 200 by 200 face and a party hat it only shows when you say hello. */
import { useRef, useState, type CSSProperties } from 'react'
const K = '#2b1b2e'
const Eyes = ({ x = 34, y = 96, r = 9 }: { x?: number; y?: number; r?: number }) => (
  <g className="z-eye" style={{ transformOrigin: `100px ${y}px` }}>
    {[-1, 1].map((s) => (
      <g key={s}>
        <ellipse cx={100 + s * x} cy={y} rx={r} ry={r * 1.15} fill={K} />
        <circle cx={100 + s * x + r * 0.32} cy={y - r * 0.42} r={r * 0.36} fill="#fff" />
      </g>
    ))}
  </g>
)
const Blush = ({ x = 56, y = 120, c = '#ff7f8a' }: { x?: number; y?: number; c?: string }) => (
  <g fill={c} opacity=".65">
    <ellipse cx={100 - x} cy={y} rx="13" ry="8" />
    <ellipse cx={100 + x} cy={y} rx="13" ry="8" />
  </g>
)
const Hat = ({ y = 30, x = 100, a = '#ff4f7b', b = '#ffd23f' }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="z-hat">
      <path d="M-26 8L0-54 26 8Q0 18-26 8Z" fill={a} />
      <path d="M-18-10L14-20 8-34-11-27ZM-24 5Q0 14 25 3L21-7Q-2 4-21-4Z" fill={b} />
      <circle cy="-56" r="9" fill={b} />
    </g>
  </g>
)
const Smile = ({ y = 128, w = 14, open }: { y?: number; w?: number; open?: boolean }) => (
  <>
    <path
      d={`M${100 - w} ${y}Q100 ${y + w} ${100 + w} ${y}`}
      fill="none"
      stroke={K}
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      className={open ? undefined : 'z-ha'}
      d={`M${100 - w} ${y}Q100 ${y - 3} ${100 + w} ${y}Q${100 + w * 0.7} ${y + w * 1.7} 100 ${y + w * 1.7}T${100 - w} ${y}Z`}
      fill="#8a1f3d"
    />
  </>
)
const Tiger = () => (
  <>
    <circle cx="44" cy="46" r="25" fill="#f28a1c" />
    <circle cx="156" cy="46" r="25" fill="#f28a1c" />
    <circle cx="44" cy="48" r="13" fill="#ffd9b0" />
    <circle cx="156" cy="48" r="13" fill="#ffd9b0" />
    <path d="M100 26C158 26 184 62 184 108 184 158 146 184 100 184S16 158 16 108C16 62 42 26 100 26Z" fill="#ff9f2e" />
    <path
      d="M100 28V58M80 30Q80 48 86 54M120 30Q120 48 114 54M18 92L44 98M16 114L42 114M182 92L156 98M184 114L158 114M22 138L44 130M178 138L156 130"
      stroke={K}
      strokeWidth="9"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M100 104C130 104 152 122 152 146 152 168 128 180 100 180S48 168 48 146C48 122 70 104 100 104Z"
      fill="#fff4e2"
    />
    <path d="M86 112Q100 106 114 112 112 126 100 128 88 126 86 112Z" fill="#e0426b" />
    <Eyes y={90} x={36} />
    <Smile y={138} w={16} />
    <Blush y={122} x={62} />
  </>
)
const Elephant = () => (
  <>
    <path className="z-ear" d="M52 60C10 22-14 60-6 106 0 148 34 158 54 136Z" fill="#7f93c9" />
    <path className="z-ear r" d="M148 60C190 22 214 60 206 106 200 148 166 158 146 136Z" fill="#7f93c9" />
    <path
      d="M42 74C22 58 10 76 14 104 18 126 34 132 48 124ZM158 74C178 58 190 76 186 104 182 126 166 132 152 124Z"
      fill="#ffb1c2"
    />
    <path d="M100 24C146 24 164 58 162 100 160 142 136 158 100 158S40 142 38 100C36 58 54 24 100 24Z" fill="#9db0e2" />
    <path
      className="z-trunk"
      d="M100 108C104 140 106 164 98 178 88 194 66 190 66 176"
      fill="none"
      stroke="#9db0e2"
      strokeWidth="34"
      strokeLinecap="round"
    />
    <path d="M88 134H116M88 150H115M84 166H108" stroke="#7f93c9" strokeWidth="5" strokeLinecap="round" />
    <Eyes y={88} x={34} />
    <Blush y={112} x={44} />
    <path d="M72 132Q66 146 72 152Q80 148 82 138ZM128 132Q134 146 128 152Q120 148 118 138Z" fill="#fff" />
  </>
)
const Monkey = () => (
  <>
    <circle cx="22" cy="100" r="27" fill="#8c4f2f" />
    <circle cx="178" cy="100" r="27" fill="#8c4f2f" />
    <circle cx="24" cy="101" r="15" fill="#ffcfa3" />
    <circle cx="176" cy="101" r="15" fill="#ffcfa3" />
    <path d="M100 20C152 20 178 58 178 102 178 152 144 182 100 182S22 152 22 102C22 58 48 20 100 20Z" fill="#a4623c" />
    <path d="M94 22Q82 2 98-4 96 8 104 8 112 6 112 0 118 14 108 22Z" fill="#8c4f2f" />
    <path
      d="M100 70C112 52 156 52 156 92 156 108 150 114 150 120 156 158 128 174 100 174S44 158 50 120C50 114 44 108 44 92 44 52 88 52 100 70Z"
      fill="#ffd9b0"
    />
    <Eyes y={92} x={26} r={10} />
    <path d="M92 114h4M104 114h4" stroke={K} strokeWidth="6" strokeLinecap="round" />
    <Smile y={134} w={24} open />
    <Blush y={122} x={46} />
  </>
)
const Giraffe = () => (
  <>
    <path d="M58 150H142V260H58Z" fill="#ffcb45" />
    <path d="M64 196h26l6 22-20 12-14-6zM108 176h26l4 24-24 8-12-14zM104 226h30l-2 30h-30z" fill="#d9822b" />
    <path d="M78 40V6M122 40V6" stroke="#d9822b" strokeWidth="9" strokeLinecap="round" />
    <circle cx="78" cy="4" r="11" fill="#8a4a20" />
    <circle cx="122" cy="4" r="11" fill="#8a4a20" />
    <path d="M46 58Q8 34 6 60 14 84 50 78ZM154 58Q192 34 194 60 186 84 150 78Z" fill="#ffcb45" />
    <path d="M44 60Q18 46 16 60 24 74 48 72ZM156 60Q182 46 184 60 176 74 152 72Z" fill="#ff9fb0" />
    <path
      d="M100 28C140 28 156 54 152 92 150 120 154 130 146 146 134 170 66 170 54 146 46 130 50 120 48 92 44 54 60 28 100 28Z"
      fill="#ffd35c"
    />
    <path d="M66 36Q84 30 86 44 78 56 62 52ZM132 40Q146 50 144 62 132 64 124 52Z" fill="#d9822b" />
    <path d="M100 112C134 112 150 124 146 146 136 172 64 172 54 146 50 124 66 112 100 112Z" fill="#fff0cc" />
    <path d="M84 128q5-4 7 2M109 130q3-6 8-2" stroke={K} strokeWidth="5" strokeLinecap="round" fill="none" />
    <Eyes y={86} x={36} />
    <Smile y={143} w={13} />
    <Blush y={108} x={42} />
  </>
)
const Toucan = () => (
  <>
    <path d="M96 24C146 24 164 66 160 112 156 170 128 196 92 196S26 164 28 108C30 58 56 24 96 24Z" fill="#262b52" />
    <path d="M96 58C126 58 136 86 130 118 122 150 100 158 82 154 54 146 50 58 96 58Z" fill="#fff6e4" />
    <path
      className="z-beak"
      d="M104 76C150 58 206 74 212 122 214 134 204 138 198 128 178 114 140 118 110 118Z"
      fill="#ff8a1f"
    />
    <path d="M170 74C198 84 210 102 212 122 214 134 204 138 198 128 194 124 188 122 182 120Z" fill="#e63a4e" />
    <path d="M110 104C146 98 180 100 206 128" stroke="#c4560b" strokeWidth="4" fill="none" strokeLinecap="round" />
    <circle cx="90" cy="86" r="21" fill="#2fc4d6" />
    <g className="z-eye" style={{ transformOrigin: '90px 86px' }}>
      <circle cx="92" cy="86" r="11" fill={K} />
      <circle cx="96" cy="81" r="4" fill="#fff" />
    </g>
    <path className="z-wing" d="M34 118C12 140 14 178 34 196 52 180 58 146 48 124Z" fill="#3b4279" />
    <path
      d="M84 26Q74 6 62 6 72 14 72 28M98 24Q96 4 86-2 90 12 86 26"
      stroke="#262b52"
      strokeWidth="8"
      fill="none"
      strokeLinecap="round"
    />
  </>
)
const Croc = () => (
  <>
    <path
      d="M34 84C34 50 60 40 74 60 90 56 110 56 126 60 140 40 166 50 166 84 188 110 190 182 100 184 10 182 12 110 34 84Z"
      fill="#4fb84a"
    />
    <circle cx="58" cy="68" r="21" fill="#fff" />
    <circle cx="142" cy="68" r="21" fill="#fff" />
    <g className="z-eye" style={{ transformOrigin: '100px 70px' }}>
      <circle cx="62" cy="71" r="11" fill={K} />
      <circle cx="138" cy="71" r="11" fill={K} />
      <circle cx="66" cy="66" r="4" fill="#fff" />
      <circle cx="142" cy="66" r="4" fill="#fff" />
    </g>
    <path d="M100 96C152 94 178 116 176 146 172 182 28 182 24 146 22 116 48 94 100 96Z" fill="#6ed060" />
    <circle cx="78" cy="112" r="5" fill="#2f8436" />
    <circle cx="122" cy="112" r="5" fill="#2f8436" />
    <path d="M34 138Q100 172 166 138" stroke="#1f5e2c" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path
      d="M52 146l8 16 9-10M86 154l8 16 9-15M120 153l9 14 8-17M66 40l9-16 9 16M92 36l8-18 8 18M116 40l9-16 9 16"
      fill="#fff"
    />
    <path d="M66 42l9-16 9 17zM92 38l8-18 8 18zM116 43l9-17 9 16z" fill="#2f9a3e" />
    <Blush y={128} x={64} />
  </>
)
const Sloth = () => (
  <>
    <path d="M100 22C152 22 182 58 182 104 182 152 148 182 100 182S18 152 18 104C18 58 48 22 100 22Z" fill="#a08468" />
    <path d="M100 48C146 44 164 76 160 112 156 150 130 166 100 166S44 150 40 112C36 76 54 44 100 48Z" fill="#ffeed6" />
    <path
      d="M40 98C44 74 78 78 88 94 82 116 56 124 42 116ZM160 98C156 74 122 78 112 94 118 116 144 124 158 116Z"
      fill="#6b4c38"
    />
    <g className="z-eye" style={{ transformOrigin: '100px 100px' }}>
      <circle cx="70" cy="99" r="8" fill={K} />
      <circle cx="130" cy="99" r="8" fill={K} />
      <circle cx="73" cy="96" r="3" fill="#fff" />
      <circle cx="133" cy="96" r="3" fill="#fff" />
    </g>
    <ellipse cx="100" cy="116" rx="13" ry="9" fill={K} />
    <Smile y={132} w={18} />
    <path d="M70 30Q86 44 100 32 114 46 132 30" fill="#8a6f55" />
    <Blush y={134} x={46} />
  </>
)
const Lion = () => (
  <>
    <g className="z-mane">
      {Array.from({ length: 14 }, (_, i) => (
        <circle
          key={i}
          cx={+(100 + Math.cos((i / 14) * 6.283) * 76).toFixed(1)}
          cy={+(104 + Math.sin((i / 14) * 6.283) * 74).toFixed(1)}
          r="27"
          fill={i % 2 ? '#c9541e' : '#e06a25'}
        />
      ))}
    </g>
    <circle cx="48" cy="52" r="19" fill="#ffc34a" />
    <circle cx="152" cy="52" r="19" fill="#ffc34a" />
    <circle cx="100" cy="106" r="70" fill="#ffd061" />
    <path
      d="M100 112C122 112 138 124 138 142 138 160 120 168 100 168S62 160 62 142C62 124 78 112 100 112Z"
      fill="#fff3d6"
    />
    <path d="M84 112Q100 104 116 112 112 126 100 128 88 126 84 112Z" fill="#8a3a20" />
    <Eyes y={94} x={32} />
    <Smile y={138} w={14} />
    <Blush y={122} x={52} />
  </>
)
export const ZOO = {
  tiger: Tiger,
  elephant: Elephant,
  monkey: Monkey,
  giraffe: Giraffe,
  toucan: Toucan,
  croc: Croc,
  sloth: Sloth,
  lion: Lion,
}
export type Beast = keyof typeof ZOO
const PAW: Record<Beast, string> = {
    tiger: '#ff9f2e',
    elephant: '#9db0e2',
    monkey: '#a4623c',
    giraffe: '#d9822b',
    toucan: '#262b52',
    croc: '#4fb84a',
    sloth: '#a08468',
    lion: '#ffc34a',
  },
  TONE: Record<Beast, number> = {
    tiger: 330,
    elephant: 196,
    monkey: 523,
    giraffe: 392,
    toucan: 698,
    croc: 262,
    sloth: 220,
    lion: 294,
  },
  HAT: Partial<Record<Beast, [number, number]>> = {
    toucan: [92, 26],
    giraffe: [100, 32],
    croc: [100, 30],
    elephant: [100, 30],
  }
let ears: AudioContext | null = null
/** a small party-horn toot, only ever after a tap */
const toot = (hz: number) => {
  try {
    ears ??= new AudioContext()
    const a = ears,
      o = a.createOscillator(),
      g = a.createGain(),
      n = a.currentTime
    o.type = 'triangle'
    o.frequency.setValueAtTime(hz, n)
    o.frequency.exponentialRampToValueAtTime(hz * 1.5, n + 0.12)
    o.frequency.exponentialRampToValueAtTime(hz * 1.33, n + 0.3)
    g.gain.setValueAtTime(0.0001, n)
    g.gain.exponentialRampToValueAtTime(0.16, n + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, n + 0.36)
    o.connect(g).connect(a.destination)
    o.start(n)
    o.stop(n + 0.4)
  } catch {
    /* silence is fine */
  }
}
export function Friend({
  who,
  style,
  paws,
  className = '',
  hat,
}: {
  who: Beast
  style?: CSSProperties
  paws?: boolean
  className?: string
  hat?: boolean
}) {
  const [hey, set] = useState(0),
    timer = useRef(0),
    Face = ZOO[who],
    [hx, hy] = HAT[who] ?? [100, 28]
  const hello = () => {
    toot(TONE[who])
    set((n) => n + 1)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => set(0), 2600)
  }
  return (
    <button
      type="button"
      onClick={hello}
      aria-label={who}
      data-w={who}
      className={`friend ${hey ? 'hey' : ''} ${hat ? 'hatted' : ''} ${className}`}
      style={{ ...style, '--bl': `${-who.length * 1.3 - (who.charCodeAt(1) % 5)}s` } as CSSProperties}
    >
      <svg viewBox="-20 -50 240 250" key={hey}>
        <g className="z-body">
          <Face />
          <Hat x={hx} y={hy} a={who === 'tiger' || who === 'lion' ? '#3f7be0' : '#ff4f7b'} />
        </g>
        {hey > 0 && (
          <g className="z-pop">
            {Array.from({ length: 14 }, (_, i) => (
              <rect
                key={i}
                x="96"
                y="40"
                width="10"
                height="7"
                rx="2"
                fill={['#ff4f7b', '#ffd23f', '#3f7be0', '#fff', '#a7e05a'][i % 5]}
                style={
                  {
                    '--x': `${Math.cos((i / 14) * 6.283) * 120}px`,
                    '--y': `${Math.sin((i / 14) * 6.283) * 95 - 20}px`,
                  } as CSSProperties
                }
              />
            ))}
          </g>
        )}
      </svg>
      {paws && <i className="paws" style={{ '--k': PAW[who] } as CSSProperties} />}
    </button>
  )
}
