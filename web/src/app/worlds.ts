import { WORLDS } from '../templates'
import type { Kind, Tag, WorldMeta } from '../templates/kit'
import { LANG } from './i18n'
export { WORLDS }
export const worldName = (m: WorldMeta) => (LANG === 'hi' ? m.hi : m.name),
  worldLine = (m: WorldMeta) => (LANG === 'hi' ? m.lineHi : m.line)
export const world = (id?: string) => WORLDS.find((m) => m.id === id)
/** The worlds for an occasion, those made for it first. */
export const forKind = (k?: Kind) =>
  k ? WORLDS.filter((m) => m.kinds.includes(k)).sort((a, b) => +(b.kinds[0] === k) - +(a.kinds[0] === k)) : WORLDS
/** Which worlds have pictures: 1, and 2 when there is a film too. Written by tools/previews.mjs into web/public/previews/index.json and built into the site (vite.config.ts), so build again after making new ones. */
declare const __PICTURES__: Record<string, number>
export const pictures: Record<string, number> = __PICTURES__
export const TRADITION: [Tag, string, string][] = [
  ['traditional', 'Traditional', 'पारंपरिक'],
  ['south', 'South Indian', 'दक्षिण भारतीय'],
  ['nikah', 'Nikah', 'निकाह'],
  ['sikh', 'Sikh', 'सिख'],
  ['christian', 'Christian', 'ईसाई'],
]
export const MOOD: [Tag, string, string][] = [
  ['royal', 'Royal', 'शाही'],
  ['modern', 'Modern', 'मॉडर्न'],
  ['minimal', 'Quiet', 'सादा'],
  ['floral', 'Floral', 'फूलों वाला'],
  ['cinematic', 'Filmi', 'फ़िल्मी'],
  ['playful', 'Playful', 'मस्ती'],
  ['destination', 'Far away', 'दूर कहीं'],
  ['night', 'Night', 'रात'],
  ['photo', 'Photos first', 'तस्वीरों वाला'],
  ['3d', '3D', '3D'],
]
