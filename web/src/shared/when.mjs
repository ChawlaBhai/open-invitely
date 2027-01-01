/** Days and times as people say them, the same on every phone and on the server. All of them are Indian time. */
const D = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
}
const M = {
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
}
export const DAY = 864e5,
  IST = 330 * 6e4
/** A real day written 2027-02-14, or nothing. */
export const isDay = (s) =>
  typeof s === 'string' &&
  /^20\d\d-\d\d-\d\d$/.test(s) &&
  !Number.isNaN(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s
export const isTime = (s) => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s)
const parts = (s) => {
  const d = new Date(s + 'T00:00:00Z')
  return { w: d.getUTCDay(), d: d.getUTCDate(), m: d.getUTCMonth(), y: d.getUTCFullYear() }
}
export const weekday = (s, l) => D[l][parts(s).w]
export const dayNo = (s) => String(parts(s).d)
export const month = (s, l) => M[l][parts(s).m]
export const year = (s) => String(parts(s).y)
export const day = (s, l) => `${dayNo(s)} ${month(s, l)} ${year(s)}`
export const shortDay = (s, l) => `${weekday(s, l)}, ${dayNo(s)} ${month(s, l)}`
export function time(t, l) {
  if (!isTime(t)) return ''
  const [h, m] = t.split(':').map(Number),
    n = h % 12 || 12,
    mm = m ? ':' + String(m).padStart(2, '0') : ''
  if (l === 'en')
    return h === 12 && !m ? '12 noon' : h === 0 && !m ? '12 midnight' : `${n}${mm} ${h < 12 ? 'am' : 'pm'}`
  const part = h < 4 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात'
  return `${part} ${n}${mm} बजे`
}
/** The day it is in India. */
export const today = (now) => new Date(now + IST).toISOString().slice(0, 10)
/** The moment something starts; without a time, midnight. */
export const moment = (d, t) => Date.parse(`${d}T${t || '00:00'}:00Z`) - IST
/** The first moment after that day in India. */
export const after = (d) => moment(d) + DAY
const z = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '')
export const stamp = (f) => (f.time ? z(moment(f.date, f.time)) : f.date.replace(/-/g, ''))
export const nextDay = (d) => new Date(Date.parse(d) + DAY).toISOString().slice(0, 10).replace(/-/g, '')
