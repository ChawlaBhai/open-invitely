/** Leaves, vines and flowers. All of them sway from the stem. */
import { n1 } from '../_shared/travel'
export const Monstera = ({ a = '#17a05d', b = '#0d7a4f' }) => (
  <svg viewBox="0 0 300 320" aria-hidden>
    <path d="M150 318C150 250 150 180 148 60" stroke={b} strokeWidth="9" fill="none" />
    <path
      d="M150 14C196 4 262 40 284 104 262 100 240 108 226 120 250 124 280 140 290 168 266 164 240 168 224 178 246 184 264 202 268 226 238 222 206 232 150 262 94 232 62 222 32 226 36 202 54 184 76 178 60 168 34 164 10 168 20 140 50 124 74 120 60 108 38 100 16 104 38 40 104 4 150 14Z"
      fill={a}
    />
    <path
      d="M150 30V256M150 96Q196 74 246 84M150 96Q104 74 54 84M150 146Q200 128 256 148M150 146Q100 128 44 148M150 198Q194 184 238 206M150 198Q106 184 62 206"
      stroke={b}
      strokeWidth="6"
      fill="none"
      strokeLinecap="round"
    />
    <path d="M150 14C196 4 262 40 284 104 262 100 240 108 226 120 206 100 170 60 150 14Z" fill="#fff" opacity=".12" />
    <g fill={b}>
      <ellipse cx="184" cy="122" rx="12" ry="6" transform="rotate(-20 184 122)" />
      <ellipse cx="116" cy="122" rx="12" ry="6" transform="rotate(20 116 122)" />
      <ellipse cx="186" cy="172" rx="12" ry="6" transform="rotate(-10 186 172)" />
      <ellipse cx="114" cy="172" rx="12" ry="6" transform="rotate(10 114 172)" />
    </g>
  </svg>
)
export const Banana = ({ a = '#57c84d', b = '#2f9a4a' }) => (
  <svg viewBox="0 0 200 420" aria-hidden>
    <path
      d="M96 418C100 300 104 160 100 6 150 44 186 130 184 214 170 208 160 210 150 216 164 224 176 238 178 256 160 252 148 256 140 264 156 276 160 292 158 312 136 330 116 344 100 348 60 336 22 300 14 236 30 236 42 232 50 224 34 220 20 208 14 192 30 192 44 188 52 180 36 172 24 156 22 138 34 82 66 34 100 6Z"
      fill={a}
    />
    <path d="M100 20C104 160 102 300 97 418" stroke={b} strokeWidth="9" fill="none" strokeLinecap="round" />
    {[70, 116, 162, 208, 254, 300].map((y, i) => (
      <path
        key={y}
        d={`M102 ${y + 22}Q140 ${y - 6} ${166 - i * 4} ${y}M101 ${y + 22}Q62 ${y - 6} ${36 + i * 3} ${y}`}
        stroke={b}
        strokeWidth="4.5"
        fill="none"
        strokeLinecap="round"
      />
    ))}
  </svg>
)
export const Fern = ({ a = '#0d7a4f', b = '#0a5f42' }) => (
  <svg viewBox="0 0 300 300" aria-hidden>
    {[-62, -36, -12, 14, 38, 64].map((r, i) => (
      <g key={r} transform={`rotate(${r} 150 300)`}>
        <path d="M150 300Q146 180 150 40" stroke={b} strokeWidth="6" fill="none" />
        {Array.from({ length: 10 }, (_, k) => {
          const y = 66 + k * 21,
            w = 14 + k * 3.4
          return (
            <path
              key={k}
              d={`M150 ${y + 12}Q${n1(150 - w)} ${y + 8} ${n1(150 - w * 1.5)} ${y - 6}Q${n1(150 - w * 0.5)} ${y - 8} 150 ${y}Q${n1(150 + w * 0.5)} ${y - 8} ${n1(150 + w * 1.5)} ${y - 6}Q${n1(150 + w)} ${y + 8} 150 ${y + 12}Z`}
              fill={i % 2 ? a : b}
            />
          )
        })}
      </g>
    ))}
  </svg>
)
export const Bush = ({ a = '#17a05d', b = '#0d7a4f', c = '#57c84d' }) => (
  <svg viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden>
    <path
      d="M0 180V96C18 60 66 58 84 84 92 40 156 34 176 76 194 32 262 30 282 74 304 28 372 34 386 80 406 40 470 44 480 86 502 54 566 60 600 98V180Z"
      fill={b}
    />
    <path
      d="M0 180V130C30 96 74 98 92 124 112 82 172 84 188 122 214 80 280 84 296 124 318 86 380 88 396 126 420 92 476 94 490 128 514 100 570 104 600 134V180Z"
      fill={a}
    />
    {[
      [50, 128],
      [140, 116],
      [236, 112],
      [345, 118],
      [442, 122],
      [540, 130],
    ].map(([x, y]) => (
      <path
        key={x}
        d={`M${x - 22} ${y + 14}Q${x} ${y - 14} ${x + 22} ${y + 14}`}
        stroke={c}
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
    ))}
  </svg>
)
export const Flower = ({ a = '#ff6b8f', b = '#ffd23f' }) => (
  <svg viewBox="0 0 100 100" aria-hidden>
    {[0, 72, 144, 216, 288].map((r) => (
      <path key={r} d="M50 50C30 34 34 6 50 4 66 6 70 34 50 50Z" fill={a} transform={`rotate(${r} 50 50)`} />
    ))}
    <circle cx="50" cy="50" r="13" fill={b} />
  </svg>
)
export const Vine = ({ flip }: { flip?: boolean }) => (
  <svg
    viewBox="0 0 60 400"
    preserveAspectRatio="none"
    aria-hidden
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
  >
    <path d="M30 0C10 80 50 140 30 210S20 330 32 400" stroke="#0d7a4f" strokeWidth="7" fill="none" />
    {[30, 90, 150, 215, 280, 345].map((y, i) => (
      <path
        key={y}
        d={i % 2 ? `M30 ${y}q24-20 28 4-10 18-28-4z` : `M28 ${y}q-24-20-28 4 10 18 28-4z`}
        fill={i % 3 ? '#17a05d' : '#57c84d'}
      />
    ))}
  </svg>
)
