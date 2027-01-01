/** So many a minute from one address. In memory only, and it forgets every minute: no address is ever written down. */
export function limiter(now = Date.now) {
  let minute = 0,
    seen = new Map()
  return (what, who, most) => {
    const m = Math.floor(now() / 60e3)
    if (m !== minute) {
      minute = m
      seen = new Map()
    }
    const k = what + ' ' + who,
      n = (seen.get(k) ?? 0) + 1
    if (seen.size < 50_000 || seen.has(k)) seen.set(k, n)
    return n <= most
  }
}
