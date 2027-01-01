import type { WorldMeta } from '../kit'
/** What the gallery knows about this world. The types are explained in ../kit.tsx. */
export default {
  id: '_starter', // the name of the folder
  name: 'Starter',
  hi: 'शुरुआत',
  line: 'One sentence that says what happens when you scroll',
  lineHi: 'एक वाक्य: स्क्रॉल करने पर क्या होता है',
  kinds: ['wedding', 'engagement', 'anniversary', 'birthday', 'party'], // occasions it suits, the best one first
  tags: ['modern'],
  accent: '#b3394f', // one strong colour, used around its pictures in the gallery
  dark: false,
} satisfies WorldMeta as WorldMeta
