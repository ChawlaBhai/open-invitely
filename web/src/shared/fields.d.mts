import type { Fn, Invite, Kind } from '../templates/kit'
export interface EventFn {
  id: string
  kind: string
  name: string
  date: string
  time: string
  place: string
  addr: string
  map: string
  dress: string
  tone: string
  note: string
  off: boolean
}
export interface EventData {
  design: string
  kind: Kind
  lang: 'en' | 'hi'
  a: string
  b: string
  age?: number
  hosts: string
  invocation: string
  message: string
  hashtag: string
  ending: string
  meat: boolean
  story: { title: string; text: string }[]
  fns: EventFn[]
  replyBy: string
}
export interface Reply {
  n: Record<string, number>
  jain: number
  meat: number
  note: string
  asks: number
  no?: boolean
  at?: number
}
export interface Family {
  id: string
  token: string
  name: string
  whole: boolean
  seats: number
  fns: string[]
  lang: string
  sent: number | null
  nudged: number | null
  told: number | null
  made: number
  walkin: boolean
  helper?: string | null
  reply: Reply | null
}
export interface Slip {
  at: number
  was: Partial<Record<'date' | 'time' | 'place' | 'addr', string>>
  off?: boolean
}
export interface Seen {
  design: string
  invite: Invite
  meat: boolean
  over: string[]
  open: boolean
  news: { id: string; at: number; keys: string[]; off?: boolean }[]
  reply: Reply | null
  anyone?: boolean
}
export interface Count {
  id: string
  invited: number
  yes: number
  families: number
  no: number
  wait: number
  waitSeats: number
  waitOpen: number
  ask: number
  veg: number
  jain: number
  meat: number
}
export const TONES: string[], MAX_FNS: number, MAX_SEATS: number, SPARE: number, NOT_SAID: number, MAX_STORY: number
export const line: (v: unknown, max: number) => string,
  noPhone: (s: string) => string,
  hasPhone: (s: unknown) => boolean,
  isMap: (s: string) => boolean,
  ending: (v: unknown) => string,
  endingOf: (d: Partial<EventData>) => string
export function cleanEvent(
  input: unknown,
  now: number,
  old?: EventData | null,
  worlds?: (id: string) => boolean,
): { data: EventData; wrong?: undefined; fn?: undefined } | { data?: undefined; wrong: string; fn?: string }
export function count(data: EventData, fams: { fns: string[]; seats: number; reply: Reply | null }[]): Count[]
export function toInvite(
  data: Partial<EventData>,
  fns: Partial<EventFn>[],
  o?: { lang?: string; photos?: string[]; guest?: Invite['guest'] | null; slips?: Record<string, Slip> },
): Invite
export type { Fn }
