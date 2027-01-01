/** The language is part of the address (/hi/…), so every page can be found and sent in either one. The choice is remembered. */
export type Lang = 'en' | 'hi'
export const LANG: Lang = /^\/hi(\/|$)/.test(location.pathname) ? 'hi' : 'en',
  BASE = LANG === 'hi' ? '/hi' : ''
export const t = (en: string, hi: string) => (LANG === 'hi' ? hi : en)
export const remember = (k: string, v?: string) => {
  try {
    if (v === undefined) return localStorage.getItem('invitely.' + k)
    localStorage.setItem('invitely.' + k, v)
  } catch {
    /* not allowed: then it is not remembered */
  }
  return null
}
export const here = () => location.pathname.replace(/^\/hi(?=\/|$)/, '') || '/'
export function speak(l: Lang) {
  remember('lang', l)
  location.assign(
    (l === 'hi' ? '/hi' : '') + (here() === '/' && l === 'hi' ? '' : here()) + location.search + location.hash,
  )
}
