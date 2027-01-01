/** Things that are never seen, only the shadows they throw on the marble. One for each kind of function. */
import { range } from '../_shared/sections'
const leaf = 'M0 0C16-22 58-26 84 0C58 20 18 18 0 0Z'
const Branch = () => (
  <g>
    {<path d="M-20 60C120 90 260 180 420 380" stroke="#000" strokeWidth="7" fill="none" />}
    {range(15).map((i) => {
      const t = i / 14,
        x = -10 + 420 * t,
        y = 62 + 40 * t + 280 * t * t
      return (
        <path
          key={i}
          d={leaf}
          transform={`translate(${x} ${y}) rotate(${(i % 2 ? 96 : -24) + t * 34}) scale(${1.5 - t * 0.5})`}
        />
      )
    })}
    <path d="M130 100C190 60 260 50 330 60" stroke="#000" strokeWidth="5" fill="none" />
    {range(8).map((i) => (
      <path
        key={i}
        d={leaf}
        transform={`translate(${150 + i * 24} ${90 - i * 6}) rotate(${i % 2 ? 60 : -58}) scale(1.05)`}
      />
    ))}
  </g>
)
const Garland = () => (
  <g>
    {[
      [0, 60, 210],
      [150, 40, 330],
      [300, 70, 250],
      [420, 30, 380],
    ].map(([x, y, h], k) => (
      <g key={k}>
        <path d={`M${x} -20V${y + h}`} stroke="#000" strokeWidth="3" />
        {range(Math.floor(h / 34)).map((i) => (
          <g key={i} transform={`translate(${x} ${y + i * 34}) rotate(${i * 31})`}>
            {range(8).map((j) => (
              <circle key={j} cx={13 * Math.cos(j * 0.785)} cy={13 * Math.sin(j * 0.785)} r="8" />
            ))}
            <circle r="11" />
          </g>
        ))}
        <path d={`M${x - 10} ${y + h}l10 34l10-34z`} />
      </g>
    ))}
  </g>
)
const Bells = () => (
  <g>
    {range(6).map((i) => {
      const x = 10 + i * 82,
        y = 90 + [60, 150, 20, 190, 80, 130][i]
      return (
        <g key={i}>
          <path d={`M${x} -20V${y}`} stroke="#000" strokeWidth="3" />
          <path
            d={`M${x} ${y}C${x + 34} ${y + 6} ${x + 26} ${y + 58} ${x + 48} ${y + 74}H${x - 48}C${x - 26} ${y + 58} ${x - 34} ${y + 6} ${x} ${y}Z`}
          />
          <circle cx={x} cy={y + 82} r="11" />
        </g>
      )
    })}
  </g>
)
const Canopy = () => (
  <g>
    <path d="M-30 -20H470V40C440 120 400 130 370 60C340 150 290 160 262 70C230 170 180 170 156 74C130 160 80 150 56 60C30 120 0 110-30 40Z" />
    {[40, 400].map((x) => (
      <g key={x}>
        <path d={`M${x} 40V470`} stroke="#000" strokeWidth="13" />
        {range(9).map((i) => (
          <ellipse key={i} cx={x + (i % 2 ? 12 : -12)} cy={110 + i * 40} rx="17" ry="13" />
        ))}
      </g>
    ))}
    <path d="M220 470C170 410 236 380 214 300C270 350 270 390 262 410C290 400 288 380 292 370C318 420 300 450 270 470Z" />
  </g>
)
const Glasses = () => (
  <g>
    {[
      [150, -9],
      [290, 9],
    ].map(([x, a]) => (
      <g key={x} transform={`translate(${x} 80) rotate(${a})`}>
        <path d="M-58 0H58C58 70 34 104 6 110V270H52V282H-52V270H-6V110C-34 104-58 70-58 0Z" />
      </g>
    ))}
    {range(14).map((i) => (
      <circle key={i} cx={60 + ((i * 83) % 330)} cy={-10 + ((i * 37) % 80)} r={3 + (i % 4) * 2} />
    ))}
  </g>
)
const Lattice = () => (
  <g fill="none" stroke="#000" strokeWidth="11">
    {range(6).flatMap((r) =>
      range(6).map((c) => {
        const x = c * 92,
          y = r * 92,
          p = range(9)
            .map((i) => {
              const a = i * 0.785 + 0.3927,
                R = 50
              return `${i ? 'L' : 'M'}${(x + R * Math.cos(a)).toFixed(0)} ${(y + R * Math.sin(a)).toFixed(0)}`
            })
            .join('')
        return <path key={`${r}${c}`} d={p} />
      }),
    )}
  </g>
)
export const Shade = ({ kind, id }: { kind: string; id: string }) => {
  const S =
    kind === 'mehendi' || kind === 'branch'
      ? Branch
      : kind === 'haldi'
        ? Garland
        : kind === 'sangeet'
          ? Bells
          : ['reception', 'cocktail', 'dinner', 'party', 'walima'].includes(kind)
            ? Glasses
            : kind === 'nikah'
              ? Lattice
              : ['engagement', 'roka', 'lunch', 'ceremony'].includes(kind)
                ? Branch
                : Canopy
  return (
    <svg viewBox="-40 -30 540 540" className="shade" aria-hidden="true">
      <filter id={`ql${id}`} x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <g filter={`url(#ql${id})`}>
        <S />
      </g>
    </svg>
  )
}
