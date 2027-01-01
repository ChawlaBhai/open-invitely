import { range, rng } from '../_shared/sections'
export type Shape = 'foil' | 'ogee' | 'keel' | 'round'
/** the opening of an arch, w wide, springing at ys, apex at yt, standing on yb, centred on cx */
export function arch(shape: Shape, cx: number, w: number, yt: number, ys: number, yb: number, foils = 4) {
  const x0 = cx - w / 2,
    x1 = cx + w / 2,
    h = ys - yt,
    f = (n: number) => n.toFixed(1)
  if (shape === 'ogee')
    return `M${f(x0)} ${yb}V${f(ys)}C${f(x0)} ${f(ys - h * 0.5)} ${f(cx - w * 0.2)} ${f(ys - h * 0.52)} ${f(cx - w * 0.08)} ${f(yt + h * 0.2)}Q${f(cx - w * 0.02)} ${f(yt + h * 0.09)} ${f(cx)} ${f(yt)}Q${f(cx + w * 0.02)} ${f(yt + h * 0.09)} ${f(cx + w * 0.08)} ${f(yt + h * 0.2)}C${f(cx + w * 0.2)} ${f(ys - h * 0.52)} ${f(x1)} ${f(ys - h * 0.5)} ${f(x1)} ${f(ys)}V${yb}Z`
  if (shape === 'keel')
    return `M${f(x0)} ${yb}V${f(ys)}C${f(x0)} ${f(ys - h * 0.62)} ${f(cx - w * 0.3)} ${f(ys - h * 0.8)} ${f(cx)} ${f(yt)}C${f(cx + w * 0.3)} ${f(ys - h * 0.8)} ${f(x1)} ${f(ys - h * 0.62)} ${f(x1)} ${f(ys)}V${yb}Z`
  if (shape === 'round')
    return `M${f(x0)} ${yb}V${f(ys)}h${f(w * 0.05)}C${f(x0 - w * 0.06)} ${f(yt + h * 0.06)} ${f(cx - w * 0.24)} ${f(yt)} ${f(cx)} ${f(yt)}S${f(x1 + w * 0.06)} ${f(yt + h * 0.06)} ${f(x1 - w * 0.05)} ${f(ys)}h${f(w * 0.05)}V${yb}Z`
  const at = (t: number): [number, number] => {
    const u = 1 - t
    return [
      u * u * u * x0 + 3 * u * u * t * x0 + 3 * u * t * t * (cx - w * 0.24) + t * t * t * cx,
      u * u * u * ys + 3 * u * u * t * (ys - h * 0.62) + 3 * u * t * t * (yt + h * 0.14) + t * t * t * yt,
    ]
  }
  const p = range(foils + 1).map((i) => at(i / foils))
  let d = `M${f(x0)} ${yb}V${f(ys)}`
  for (let i = 1; i <= foils; i++) {
    const r = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) * 0.54
    d +=
      i === foils
        ? `Q${f(p[i - 1][0] + 1)} ${f(p[i][1] + (p[i - 1][1] - p[i][1]) * 0.3)} ${f(cx)} ${f(yt)}`
        : `A${f(r)} ${f(r)} 0 0 1 ${f(p[i][0])} ${f(p[i][1])}`
  }
  for (let i = foils; i >= 1; i--) {
    const q = [2 * cx - p[i - 1][0], p[i - 1][1]],
      r = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) * 0.54
    d +=
      i === foils
        ? `Q${f(q[0] - 1)} ${f(p[i][1] + (q[1] - p[i][1]) * 0.3)} ${f(q[0])} ${f(q[1])}`
        : `A${f(r)} ${f(r)} 0 0 1 ${f(q[0])} ${f(q[1])}`
  }
  return d + `V${yb}Z`
}
/** one wall of the arcade with its opening, for a tall and for a wide screen */
export function Wall({
  shape,
  w,
  top,
  spring,
  c,
  id,
  foils,
  wide,
}: {
  shape: Shape
  w: number
  top: number
  spring: number
  c: [string, string, string]
  id: string
  foils?: number
  wide?: boolean
}) {
  const W = wide ? 1280 : 390,
    H = 800,
    cx = W / 2,
    d = arch(shape, cx, w, top, spring, H + 10, foils),
    g = 14,
    d2 = arch(shape, cx, w + g * 2, top - g * 1.5, spring, H + 10, foils),
    d3 = arch(shape, cx, w + g * 4, top - g * 3, spring, H + 10, foils)
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`wall ${wide ? 'wd' : 'tl'}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`nw${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c[0]} />
          <stop offset="1" stopColor={c[1]} />
        </linearGradient>
      </defs>
      <path fillRule="evenodd" fill={`url(#nw${id})`} d={`M${-W} ${-H}H${W * 2}V${H * 2}H${-W}Z${d}`} />
      <path d={d2} fill="none" stroke={c[2]} strokeWidth="2" opacity=".8" />
      <path d={d3} fill="none" stroke={c[2]} strokeWidth="1" opacity=".55" />
      <path d={d} fill="none" stroke={c[2]} strokeWidth="5" />
      {range(wide ? 9 : 5).map((i) => {
        const y = top - 58 - 0 * i,
          x = cx + (i - (wide ? 4 : 2)) * (wide ? 150 : 84)
        return (
          <g key={i} transform={`translate(${x} ${y})`} stroke={c[2]} strokeWidth="1.6" fill="none" opacity=".6">
            <path d="M0-20L6-6L20 0L6 6L0 20L-6 6L-20 0L-6-6Z" />
            <path d="M-14-14H14V14H-14Z" />
          </g>
        )
      })}
      {[cx - w / 2 - 2, cx + w / 2 + 2].map((x, k) => (
        <g key={k} fill={c[2]}>
          <rect x={x - 17} y={spring - 9} width="34" height="7" rx="2" />
          <rect x={x - 12} y={spring} width="24" height="13" rx="4" opacity=".7" />
        </g>
      ))}
    </svg>
  )
}
export const Lantern = ({ v = 0, id, w = 90 }: { v?: number; id: string; w?: number }) => {
  const body = [
    'M-24-6L-30 34L-18 74H18L30 34L24-6Z',
    'M0-14C34-4 40 34 26 58C18 72 8 78 0 84C-8 78-18 72-26 58C-40 34-34-4 0-14Z',
    'M-20-8H20V70H-20Z',
  ][v % 3]
  return (
    <svg viewBox="-90 -190 180 330" className="lan" style={{ width: w }} aria-hidden="true">
      <defs>
        <radialGradient id={`ng${id}`}>
          <stop offset="0" stopColor="#ffe9b8" stopOpacity=".95" />
          <stop offset=".28" stopColor="#ffc869" stopOpacity=".5" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`nb${id}`} x2="1">
          <stop offset="0" stopColor="#6b4a16" />
          <stop offset=".4" stopColor="#f0cf85" />
          <stop offset="1" stopColor="#6b4a16" />
        </linearGradient>
        <clipPath id={`nc${id}`}>
          <path d={body} />
        </clipPath>
      </defs>
      <circle className="gl" cy="34" r="88" fill={`url(#ng${id})`} />
      <path d="M0-190V-38" stroke="#c9a45a" strokeWidth="2.4" />
      <circle cy="-40" r="6" fill="none" stroke="#e8c67c" strokeWidth="3" />
      <path d="M-24-6C-22-22-8-24 0-36C8-24 22-22 24-6Z" fill={`url(#nb${id})`} />
      <path d={body} fill="#ffdf98" />
      <g clipPath={`url(#nc${id})`}>
        <circle cy="38" r="22" fill="#fffbe9" />
        <g stroke="#8a6322" strokeWidth="2.6" fill="none">
          {range(5).flatMap((r) =>
            range(4).map((c) => (
              <path
                key={`${r}${c}`}
                transform={`translate(${-30 + c * 20} ${2 + r * 20})`}
                d="M0-10L10 0L0 10L-10 0ZM-10-10L10 10M10-10L-10 10"
              />
            )),
          )}
        </g>
      </g>
      <path d={body} fill="none" stroke={`url(#nb${id})`} strokeWidth="5" />
      <path d="M-18 76H18L10 88H-10Z" fill={`url(#nb${id})`} />
      <path d="M0 88V104M-6 104L0 132L6 104Z" stroke="#c9a45a" fill="#c9a45a" strokeWidth="2" />
    </svg>
  )
}
/** moon, stars, far domes and still water */
export const Night = ({ id, plain }: { id: string; plain?: boolean }) => {
  const q = rng(77)
  return (
    <svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" className="night" aria-hidden="true">
      <defs>
        <linearGradient id={`ns${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04161f" />
          <stop offset=".45" stopColor="#0b3b47" />
          <stop offset=".66" stopColor="#3d8a85" />
          <stop offset=".72" stopColor="#8fc4b2" />
        </linearGradient>
        <radialGradient id={`nm${id}`}>
          <stop offset="0" stopColor="#fffdf0" />
          <stop offset=".3" stopColor="#fff8dc" stopOpacity=".5" />
          <stop offset="1" stopColor="#cfe9d8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`nq${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5aa399" />
          <stop offset=".3" stopColor="#17565a" />
          <stop offset="1" stopColor="#05202a" />
        </linearGradient>
      </defs>
      <rect x="-900" y="-400" width="3000" height="1100" fill={`url(#ns${id})`} />
      <g fill="#fffbe6">
        {range(120).map((i) => (
          <circle key={i} cx={-300 + q() * 1800} cy={-60 + q() * 480} r={0.7 + q() * 1.8} opacity={0.3 + q() * 0.7} />
        ))}
      </g>
      <circle cx="600" cy="205" r="240" fill={`url(#nm${id})`} opacity=".75" />
      <circle cx="600" cy="205" r="66" fill="#fffbea" />
      <g fill="#e6e6cf" opacity=".7">
        <circle cx="580" cy="190" r="13" />
        <circle cx="622" cy="222" r="17" />
        <circle cx="612" cy="180" r="7" />
      </g>
      <g fill="#1d5f62">
        <path d="M-900 640V600H60V560H90V600H230V572C230 548 262 548 268 528C274 548 306 548 306 572V600H420V640ZM780 640V600H890V572C890 548 922 548 928 528C934 548 966 548 966 572V600H1110V560H1140V600H2100V640Z" />
      </g>
      {!plain && (
        <>
          <g fill="#0d4149">
            <path d="M440 640V548H480V520H520C500 440 590 430 600 372C610 430 700 440 680 520H720V548H760V640Z" />
            <path d="M378 640V420L388 396L398 420V640ZM802 640V420L812 396L822 420V640Z" />
            <path d="M372 470H404V480H372ZM796 470H828V480H796Z" />
            <path d="M446 548C440 516 470 516 474 496C478 516 508 516 502 548ZM698 548C692 516 722 516 726 496C730 516 760 516 754 548Z" />
          </g>
          <g fill="#ffd98a">
            {[
              [470, 590],
              [510, 590],
              [690, 590],
              [730, 590],
            ].map(([x, y]) => (
              <path
                key={x}
                d={`M${x - 9} 632V${y + 10}Q${x - 9} ${y} ${x} ${y - 6}Q${x + 9} ${y} ${x + 9} ${y + 10}V632Z`}
              />
            ))}
            <path d="M572 640V588Q572 562 600 546Q628 562 628 588V640Z" />
          </g>
        </>
      )}
      <rect x="-900" y="640" width="3000" height="700" fill={`url(#nq${id})`} />
      {!plain && (
        <g opacity=".5" transform="translate(0 1280) scale(1 -1)">
          <path d="M480 640V520H520C500 440 590 430 600 372C610 430 700 440 680 520H720V640Z" fill="#0d4149" />
        </g>
      )}
      <g fill="#fff3c9">
        {range(22).map((i) => (
          <rect
            key={i}
            x={600 - (90 - i * 2.4) * (0.4 + q() * 0.6)}
            y={654 + i * 11}
            width={(180 - i * 4.8) * (0.3 + q() * 0.7)}
            height="3"
            rx="1.5"
            opacity={0.75 - i * 0.026}
          />
        ))}
      </g>
    </svg>
  )
}
