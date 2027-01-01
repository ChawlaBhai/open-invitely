/** Clay, wick and flame. */
export const Flame = ({ s = 1 }: { s?: number }) => (
  <g className="d-fl" transform={`scale(${s})`}>
    <g className="d-flick">
      <path d="M0 0C-20-16-19-42 0-84 19-42 20-16 0 0Z" fill="#ff7a14" />
      <path d="M0-2C-13-14-12-34 0-62 12-34 13-14 0-2Z" fill="#ffc53a" />
      <path d="M0-3C-7-10-7-22 0-38 7-22 7-10 0-3Z" fill="#fff6d2" />
    </g>
  </g>
)
/** One clay lamp, 240 by 130. The lip points right, where the wick rests. */
export const Clay = ({ big, id }: { big?: boolean; id: string }) => (
  <svg viewBox="0 -110 240 240" aria-hidden className="d-clay">
    <defs>
      <linearGradient id={`dc${id}`} x1="0" x2="1" y1="0" y2="1">
        <stop stopColor="#8a3a1f" />
        <stop offset=".5" stopColor="#c4582c" />
        <stop offset="1" stopColor="#6a2716" />
      </linearGradient>
      <radialGradient id={`do${id}`} cx=".75">
        <stop stopColor="#ffd166" />
        <stop offset="1" stopColor="#a3480f" />
      </radialGradient>
    </defs>
    <ellipse cx="116" cy="118" rx="88" ry="11" fill="#04030f" opacity=".5" />
    <path d="M10 34C14 92 60 116 112 116 168 116 206 82 232 22 200 44 60 48 10 34Z" fill={`url(#dc${id})`} />
    <path d="M10 34C10 14 62 6 116 8 176 8 216 8 232 22 224 48 168 58 112 58 56 58 12 52 10 34Z" fill="#7a3018" />
    <path
      d="M26 34C28 20 70 15 116 16 168 16 202 16 216 24 206 42 160 49 112 49 66 49 28 46 26 34Z"
      fill={`url(#do${id})`}
    />
    <path d="M110 40Q160 44 206 22" stroke="#fff0cf" strokeWidth="6" fill="none" strokeLinecap="round" />
    {big && (
      <g fill="none" stroke="#ffc98a" strokeWidth="3.4" strokeLinecap="round">
        <path d="M32 70Q110 96 206 62" />
        <path d="M48 82l7 8 8-6 8 9 9-6 8 9 9-6 9 8 9-7 9 7 8-8 9 6 8-9 9 5 7-10 9 3" opacity=".85" />
      </g>
    )}
    <g transform="translate(210 22)">
      <Flame s={big ? 1.25 : 1.3} />
    </g>
  </svg>
)
/** The far bank: pavilions and steps, all with their own small lamps. */
export const FarBank = () => {
  const dome = (x: number, y: number, w: number) =>
    `M${x - w} ${y}C${x - w} ${y - w * 1.1} ${x - w * 0.2} ${y - w * 1.15} ${x} ${y - w * 1.7}C${x + w * 0.2} ${y - w * 1.15} ${x + w} ${y - w * 1.1} ${x + w} ${y}Z`
  const pav = (x: number, y: number, w: number, h: number) =>
    `${dome(x, y, w)}M${x - w * 1.2} ${y}H${x + w * 1.2}V${y + 6}H${x - w * 1.2}ZM${x - w} ${y + 6}h${w * 0.26}V${y + h}h${-w * 0.26}ZM${x + w * 0.74} ${y + 6}h${w * 0.26}V${y + h}h${-w * 0.26}ZM${x - w * 0.13} ${y + 6}h${w * 0.26}V${y + h}h${-w * 0.26}Z`
  return (
    <svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden className="d-bank">
      <g fill="#150e3a">
        <path d={pav(140, 118, 30, 70)} />
        <path d={pav(360, 84, 44, 90)} />
        <path d={pav(600, 66, 54, 110)} />
        <path d={pav(850, 92, 40, 80)} />
        <path d={pav(1060, 112, 32, 74)} />
        <path d="M0 160H70V150H214V160H290V148H440V136H520V126H690V140H780V152H920V160H990V168H1130V158H1200V220H0Z" />
      </g>
      <path d="M0 180H1200M0 194H1200M0 208H1200" stroke="#3a2c78" strokeWidth="2" />
      <g fill="#ffb94a">
        {Array.from({ length: 74 }, (_, i) => {
          const x = (i * 173) % 1200,
            y = [172, 186, 200, 213][i % 4]
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={2 + (i % 3) * 0.5}
              className="d-far"
              style={{ animationDelay: `${(i % 11) * -0.37}s` }}
            />
          )
        })}
        {[140, 360, 600, 850, 1060].map((x, i) => (
          <circle key={x} cx={x} cy={[176, 160, 160, 160, 174][i]} r="5" />
        ))}
      </g>
    </svg>
  )
}
