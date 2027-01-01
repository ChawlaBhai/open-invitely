/** A JPEG with everything taken out that is not the picture: place, time, phone model, thumbnails, notes, and anything after the end. Returns null when it is not a JPEG we take. */
export function bare(buf, { max = 1_500_000, side = 2400 } = {}) {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf)
  if (b.length > max || b.length < 100 || b[0] !== 0xff || b[1] !== 0xd8) return null
  const parts = [b.subarray(0, 2)]
  let i = 2,
    seen = false
  while (i + 2 <= b.length) {
    if (b[i] !== 0xff) return null
    const m = b[i + 1]
    if (m === 0xff) {
      i++
      continue
    }
    if (m === 0xd9) {
      parts.push(b.subarray(i, i + 2))
      return seen ? join(parts) : null
    }
    const len = (b[i + 2] << 8) | b[i + 3]
    if (len < 2 || i + 2 + len > b.length) return null
    const end = i + 2 + len
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) {
      const h = (b[i + 5] << 8) | b[i + 6],
        w = (b[i + 7] << 8) | b[i + 8]
      if (!w || !h || w > side || h > side) return null
      parts.push(b.subarray(i, end))
    } else if (m === 0xc4 || m === 0xdb || m === 0xdd) parts.push(b.subarray(i, end))
    else if (m === 0xda) {
      let j = end
      while (j + 1 < b.length && !(b[j] === 0xff && b[j + 1] !== 0 && !(b[j + 1] >= 0xd0 && b[j + 1] <= 0xd7))) j++
      if (j + 1 >= b.length) return null
      parts.push(b.subarray(i, j))
      seen = true
      i = j
      continue
    } else if (!(m >= 0xe0 && m <= 0xef) && m !== 0xfe) return null // E0..EF and FE are the notes: dropped. Anything else has no business here
    i = end
  }
  return null
}
function join(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}
