import { fnName, title } from '../shared/names.mjs'
import { COUNTRY_CODE } from '../shared/config.mjs'
import { count, hasPhone, line, noPhone, type EventData, type Family } from '../shared/fields.mjs'
import { shortDay, time, today } from '../shared/when.mjs'
import type { View } from './api'
import { BASE, LANG, t } from './i18n'
import { markOf, put, type Item } from './store'
const digits = (s: string) => s.replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x966)).replace(/\D/g, '')
export const waNo = (p: string) => {
  const s = p.trim(),
    d = digits(s).replace(/^0+/, '')
  return s.startsWith('+') || d.length > 10 ? d : COUNTRY_CODE + d
}
export const wa = (phone: string, text: string) =>
  `https://wa.me/${phone ? waNo(phone) : ''}?text=${encodeURIComponent(text)}`
export const linkOf = (v: View, f: Pick<Family, 'token'>) =>
  `${location.origin}/i/${v.ending ? v.ending + '/' : ''}${f.token}`
export const openLink = (v: View) => `${location.origin}/i/${v.open?.link}`
export const keyLink = (key: string) => `${location.origin}${BASE}/e#k=${key}`
export const slipAt = (v: View, f: Family) =>
  Math.max(0, ...f.fns.map((id) => (v.slips[id]?.at > f.made ? v.slips[id].at : 0)))
export type Run = 'send' | 'wait' | 'tell'
export const LISTS: Record<Run, (v: View) => (f: Family) => boolean> = {
  send: () => (f) => !f.sent,
  wait: () => (f) => !!f.sent && !f.reply,
  tell: (v) => (f) => !!f.sent && !f.walkin && slipAt(v, f) > Math.max(f.sent, f.told ?? 0),
}
const does = (d: EventData, hi: boolean) => {
  const two = d.b ? `${d.a} ${hi ? 'और' : 'and'} ${d.b}` : d.a,
    many = !!d.b
  return hi
    ? {
        wedding: `${two} की शादी है`,
        engagement: `${two} की सगाई है`,
        birthday: `${two} का जन्मदिन है`,
        anniversary: `${two} की सालगिरह है`,
        baby: `${two} के घर ख़ुशियाँ आ रही हैं`,
        housewarming: `${two} का गृह प्रवेश है`,
        puja: `${two} के यहाँ पूजा है`,
        party: `${two} की पार्टी है`,
      }[d.kind]
    : {
        wedding: `${two} are getting married`,
        engagement: `${two} are getting engaged`,
        birthday: `It is ${two}’s birthday`,
        anniversary: `It is ${two}’s anniversary`,
        baby: `${two} ${many ? 'have' : 'has'} something small and wonderful to celebrate`,
        housewarming: `${two} ${many ? 'have' : 'has'} a new home`,
        puja: `There is a puja at ${two}’s`,
        party: `${two} ${many ? 'are' : 'is'} throwing a party`,
      }[d.kind]
}
/** The message as it goes into WhatsApp, in the language of that family. */
export function message(v: View, f: Family, run: Run) {
  const d = v.data,
    hi = (f.lang || d.lang) === 'hi',
    to = f.name + (f.whole ? (hi ? ', सपरिवार' : ' and family') : ''),
    url = linkOf(v, f)
  if (run === 'wait')
    return hi
      ? `${to}\n\n${title(d, 'hi')} के न्योते पर आपके जवाब की राह देख रहे हैं। कितने लोग आ रहे हैं, बस इतना बता दीजिए:\n${url}#reply`
      : `${to}\n\nWe are counting plates for ${title(d, 'en')}. Could you tell us how many of you are coming?\n${url}#reply`
  if (run === 'tell') {
    const what = d.fns
      .filter((x) => f.fns.includes(x.id) && (v.slips[x.id]?.at ?? 0) > Math.max(f.sent ?? 0, f.told ?? 0))
      .map((x) => fnName(x, hi ? 'hi' : 'en'))
      .join(', ')
    return hi
      ? `${to}\n\n${title(d, 'hi')} में कुछ बदला है${what ? ` (${what})` : ''}। न्योता एक बार फिर देख लीजिए:\n${url}`
      : `${to}\n\nSomething has changed for ${title(d, 'en')}${what ? ` (${what})` : ''}. Please look at your invitation once more:\n${url}`
  }
  return hi
    ? `${to}\n\n${does(d, true)}, और आपके बिना यह अधूरा है। यह न्योता ख़ास आपके लिए है:\n${url}`
    : `${to}\n\n${does(d, false)}, and it would not be the same without you. This invitation is yours:\n${url}`
}
export const openMessage = (v: View) =>
  v.data.lang === 'hi'
    ? `${does(v.data, true)}। आप सबको न्योता है। खोलिए और बताइए कि कौन-कौन आ रहा है:\n${openLink(v)}`
    : `${does(v.data, false)}. You are all invited. Open it and tell us who is coming:\n${openLink(v)}`
export function caterer(v: View) {
  const c = count(v.data, v.families),
    l = LANG
  return (
    `*${title(v.data, l)}*\n${t(`Counted on ${shortDay(today(Date.now()), l)}, from the replies so far`, `${shortDay(today(Date.now()), l)} तक के जवाबों से`)}\n\n` +
    v.data.fns
      .map((f, i) =>
        f.off
          ? ''
          : `*${fnName(f, l)}*, ${shortDay(f.date, l)}${f.time ? ', ' + time(f.time, l) : ''}${f.place ? '\n' + f.place : ''}\n${t('Plates', 'थालियाँ')}: ${c[i].yes}\n${t('Vegetarian', 'शाकाहारी')} ${c[i].veg}, ${t('Jain', 'जैन')} ${c[i].jain}${v.data.meat ? `, ${t('Non-veg', 'मांसाहारी')} ${c[i].meat}` : ''}${c[i].wait ? `\n${t(`${c[i].wait} families have not replied yet`, `${c[i].wait} परिवारों का जवाब बाकी`)}` : ''}`,
      )
      .filter(Boolean)
      .join('\n\n')
  )
}
/** "Sharma ji, 98765 43210, 4": a name, and after it a number and how many, in any order. One family on each line. */
export function parse(text: string) {
  return text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const o = { name: '', phone: '', seats: 0, long: false },
        p = /\+?[\d०-९][\d०-९\s().-]{6,}[\d०-९]/.exec(s)
      if (p && hasPhone(p[0])) {
        o.phone = p[0].trim()
        s = s.replace(p[0], ',')
      }
      for (const x of s
        .split(/[,\t;]+/)
        .map((y) => y.trim())
        .filter(Boolean)) {
        if (/^[\d०-९]{1,2}$/.test(x) && o.name) o.seats = Math.min(40, +digits(x))
        else if (!o.name) o.name = x
        else if (!/^\d+$/.test(x)) o.name += ', ' + x
      }
      const whole = line(noPhone(o.name.replace(/^(?:[-*•·–]+\s*|\d{1,3}[.)]\s+)+/, '')), 400)
      o.name = line(whole, 60)
      o.long = o.name !== whole
      return o
    })
    .filter((o) => o.name)
}
const cell = (s: unknown) => {
  let x = String(s ?? '')
  if (/^[=+\-@\t]/.test(x)) x = "'" + x
  return `"${x.replace(/"/g, '""')}"`
}
export const csv = (v: View, phones: Record<string, string>) =>
  '\ufeff' +
  [
    [
      t('Name', 'नाम'),
      t('WhatsApp number', 'WhatsApp नंबर'),
      t('Expected', 'उम्मीद'),
      ...v.data.fns.map((f) => fnName(f, LANG)),
      t('Jain', 'जैन'),
      ...(v.data.meat ? [t('Non-veg', 'मांसाहारी')] : []),
      t('Note', 'संदेश'),
      t('Sent', 'भेजा'),
      t('Link', 'लिंक'),
    ],
    ...v.families.map((f) => [
      f.name,
      phones[f.id] ?? '',
      f.seats || '',
      ...v.data.fns.map((x) => (f.fns.includes(x.id) ? (f.reply?.n[x.id] ?? '?') : '-')),
      f.reply?.jain ?? '',
      ...(v.data.meat ? [f.reply?.meat ?? ''] : []),
      f.reply?.note ?? '',
      f.sent ? today(f.sent) : '',
      linkOf(v, f),
    ]),
  ]
    .map((r) => r.map(cell).join(','))
    .join('\r\n')
/** The file a host keeps: the key of the invitation, and the guests' numbers, which are nowhere but on the phone that typed them. */
export const fileOf = (v: View, it: { key: string; title: string; phones: Record<string, string> }) =>
  JSON.stringify(
    {
      invitely: 3,
      key: it.key,
      title: it.title,
      families: v.families.map((f) => ({ id: f.id, name: f.name, phone: it.phones[f.id] ?? '', link: linkOf(v, f) })),
    },
    null,
    1,
  )
/** The one way a file is saved, wherever it is offered: the share page, the reminder under the guest list, before deleting. It remembers that these numbers are in a file now. */
export function saveFile(v: View, it: Item) {
  download(
    `invitely-${
      it.title
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'file'
    }-${today(Date.now())}.json`,
    fileOf(v, it),
    'application/json',
  )
  put(it.id, { kept: true, filed: markOf(it.phones), at: it.at })
}
export function download(name: string, data: BlobPart, type: string) {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([data], { type }))
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
