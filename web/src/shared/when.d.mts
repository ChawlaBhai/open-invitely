type L = string
export const DAY: number, IST: number
export const isDay: (s: unknown) => boolean, isTime: (s: unknown) => boolean
export const weekday: (s: string, l: L) => string,
  dayNo: (s: string) => string,
  month: (s: string, l: L) => string,
  year: (s: string) => string,
  day: (s: string, l: L) => string,
  shortDay: (s: string, l: L) => string
export function time(t: string | undefined, l: L): string
export const today: (now: number) => string,
  moment: (d: string, t?: string) => number,
  after: (d: string) => number,
  stamp: (f: { date: string; time?: string }) => string,
  nextDay: (d: string) => string
