import { fnName } from './names.mjs'
import { nextDay, stamp } from './when.mjs'
const esc = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n')
/** Lines of at most 75 bytes, never cutting a letter. */
const fold = (s) => {
  const e = new TextEncoder()
  let out = '',
    n = 0
  for (const c of s) {
    const b = e.encode(c).length
    if (n + b > 74) {
      out += '\r\n '
      n = 1
    }
    out += c
    n += b
  }
  return out
}
/** One function as a calendar entry. No end is given, because the invitation does not know one. */
export function calendar(d, f, l) {
  const t = stamp(f),
    where = [f.place, f.addr].filter(Boolean).join(', '),
    name = `${fnName(f, l)}: ${d.a}${d.b ? ' & ' + d.b : ''}`
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Invitely//invite//EN',
    'BEGIN:VEVENT',
    `UID:${f.id}-${f.date}@invitely`,
    `DTSTAMP:${t.length > 8 ? t : t + 'T000000Z'}`,
    f.time ? `DTSTART:${t}` : `DTSTART;VALUE=DATE:${t}`,
    ...(f.time ? [] : [`DTEND;VALUE=DATE:${nextDay(f.date)}`]),
    `SUMMARY:${esc(name)}`,
    ...(where ? [`LOCATION:${esc(where)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n')
}
