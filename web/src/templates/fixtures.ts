import type { Fn, Invite } from './kit'
/** Made-up people and drawn pictures, for previews and for building worlds. Days are always about two months ahead. */
const day = (n: number) => {
  const t = new Date(Date.now() + 55 * 864e5)
  return new Date(+t + (((6 - t.getUTCDay() + 7) % 7) + n) * 864e5).toISOString().slice(0, 10)
}
const f = (
  id: string,
  kind: string,
  n: number,
  time: string,
  place: string,
  addr: string,
  more: Partial<Fn> = {},
): Fn => ({ id, kind, name: '', date: day(n), time, place, addr, ...more })
const P = ['lights', 'hills', 'marigold', 'lake', 'palace', 'kites'].map((x) => `/demo/${x}.svg`)
const story = [
  {
    title: 'How it began',
    text: 'A shared auto in the rain, one umbrella, and a very long argument about whose stop came first.',
  },
  {
    title: 'The moment',
    text: 'He asked on her terrace with chai going cold. She said yes before he finished, then made him ask again properly.',
  },
  { title: 'Now', text: 'Two families, one long guest list, and a dance practice nobody is taking seriously enough.' },
]
export const WEDDING: Invite = {
  kind: 'wedding',
  lang: 'en',
  a: 'Kabir',
  b: 'Riya',
  hosts: 'Kamla and Mohan Malhotra',
  invocation: '॥ श्री गणेशाय नमः ॥',
  message: 'Come hungry, come early, and bring your dancing shoes.',
  hashtag: 'KabirKiRiya',
  story,
  photos: P,
  guest: { name: 'Sharma ji', whole: true, seats: 4 },
  fns: [
    f('mehen1', 'mehendi', -2, '16:00', 'Malhotra House', '14 Civil Lines, Jaipur', {
      tone: 'green',
      dress: 'Something green',
    }),
    f('haldi1', 'haldi', -1, '10:30', 'Malhotra House', '14 Civil Lines, Jaipur', {
      tone: 'yellow',
      dress: 'Yellow, and nothing you love too much',
    }),
    f('sange1', 'sangeet', -1, '19:30', 'The Courtyard', 'Bani Park, Jaipur', { dress: 'Bright and danceable' }),
    f('weddi1', 'wedding', 0, '20:00', 'Samode Bagh', 'Samode, near Jaipur', {
      dress: 'Indian festive',
      note: 'Pheras at 11:45 at night',
    }),
    f('recep1', 'reception', 1, '19:30', 'Hotel Clarks Lawn', 'JLN Marg, Jaipur'),
  ],
}
export const NIKAH: Invite = {
  ...WEDDING,
  a: 'Zaid',
  b: 'Sana',
  hosts: 'Mr and Mrs Imtiaz Siddiqui',
  invocation: 'بِسْمِ ٱللّٰهِ ٱلرَّحْمٰنِ ٱلرَّحِيمِ',
  hashtag: 'ZaidAurSana',
  fns: [
    f('mehen1', 'mehendi', -1, '19:00', 'Siddiqui House', 'Aminabad, Lucknow'),
    f('nikah1', 'nikah', 0, '17:00', 'Baradari Lawns', 'Qaiserbagh, Lucknow', { dress: 'Pastels' }),
    f('walim1', 'walima', 1, '20:00', 'Gomti Banquets', 'Gomti Nagar, Lucknow'),
  ],
}
export const SOUTH: Invite = {
  ...WEDDING,
  a: 'Karthik',
  b: 'Anjali',
  hosts: 'Lakshmi and Venkatesan',
  invocation: 'உ',
  hashtag: 'KarthikAnjali',
  fns: [
    f('engag1', 'engagement', 0, '18:00', 'Sri Mahal', 'Mylapore, Chennai'),
    f('muhur1', 'muhurtham', 1, '07:30', 'Sri Mahal', 'Mylapore, Chennai', {
      dress: 'Silk, please',
      note: 'Breakfast from 6:30',
    }),
    f('recep1', 'reception', 1, '18:30', 'Sri Mahal', 'Mylapore, Chennai'),
  ],
}
export const CHURCH: Invite = {
  ...WEDDING,
  a: 'Daniel',
  b: 'Maria',
  hosts: 'The Fernandes family',
  invocation: '',
  hashtag: 'DanielAndMaria',
  fns: [
    f('cerem1', 'ceremony', 0, '16:00', 'St. Anne’s Church', 'Talaulim, Goa'),
    f('recep1', 'reception', 0, '19:00', 'The River House', 'Divar, Goa', { dress: 'Linen and light colours' }),
  ],
}
export const SIKH: Invite = {
  ...WEDDING,
  a: 'Harman',
  b: 'Simran',
  hosts: 'S. Gurdeep Singh and family',
  invocation: 'ੴ',
  hashtag: 'HarmanSimran',
  fns: [
    f('sange1', 'sangeet', -1, '19:00', 'Singh Farms', 'Ludhiana'),
    f('anand1', 'anandkaraj', 0, '10:00', 'Gurdwara Sahib', 'Model Town, Ludhiana', { dress: 'Head covered' }),
    f('lunch1', 'lunch', 0, '13:00', 'Singh Farms', 'Ludhiana'),
  ],
}
export const BIRTHDAY: Invite = {
  kind: 'birthday',
  lang: 'en',
  a: 'Zara',
  age: 28,
  message: 'Come as you are. Leave when the neighbours complain.',
  hashtag: 'ZaraTurns28',
  story: [
    {
      title: 'This year',
      text: 'Learned pottery, killed two plants, saved one. Moved cities. Kept the same best friend.',
    },
  ],
  photos: P.slice(2),
  guest: { name: 'Aisha', seats: 2 },
  fns: [f('party1', 'party', 0, '20:00', 'The Bungalow', 'Indiranagar, Bengaluru', { dress: 'Something that shines' })],
}
export const KID: Invite = {
  ...BIRTHDAY,
  a: 'Vivaan',
  age: 5,
  message: 'There will be cake. There will be a bouncy castle. Shoes off.',
  hashtag: '',
  story: [],
  fns: [
    f('party1', 'party', 0, '17:00', 'Our terrace', 'B-12 Shanti Apartments, Pune', {
      dress: 'Anything you can jump in',
    }),
    f('cake01', 'cake', 0, '18:00', 'Our terrace', 'B-12 Shanti Apartments, Pune'),
  ],
}
export const BABY: Invite = {
  ...KID,
  kind: 'baby',
  a: 'Meera',
  b: 'Arjun',
  age: undefined,
  message: 'Ten tiny fingers on the way.',
  fns: [f('godhb1', 'godhbharai', 0, '11:00', 'Joshi House', 'Kothrud, Pune', { dress: 'Yellow or green' })],
}
export const HOME: Invite = {
  ...KID,
  kind: 'housewarming',
  a: 'Nisha',
  b: 'Rahul',
  age: undefined,
  message: 'The paint is dry. Mostly.',
  fns: [
    f('griha1', 'grihapravesh', 0, '09:30', 'Flat 402, Neem Court', 'Sector 21, Gurugram'),
    f('lunch1', 'lunch', 0, '13:00', 'Same place, bigger plates', 'Sector 21, Gurugram'),
  ],
}
export const PUJA: Invite = {
  ...KID,
  kind: 'puja',
  a: 'The Iyer family',
  age: undefined,
  invocation: '॥ श्री सत्यनारायणाय नमः ॥',
  message: 'Prasad and lunch after the aarti.',
  fns: [f('puja01', 'puja', 0, '10:00', 'Iyer House', 'Matunga, Mumbai')],
}
export const ANNIVERSARY: Invite = {
  ...WEDDING,
  kind: 'anniversary',
  a: 'Sunita',
  b: 'Rakesh',
  age: 25,
  hosts: 'Their children',
  message: 'Twenty-five years, and he still cannot find the salt.',
  hashtag: '',
  fns: [f('dinne1', 'dinner', 0, '19:30', 'The Garden Room', 'Hazratganj, Lucknow')],
}
export const ENGAGED: Invite = {
  ...WEDDING,
  kind: 'engagement',
  fns: [f('engag1', 'engagement', 0, '18:30', 'The Glasshouse', 'Khan Market, New Delhi', { dress: 'Cocktail' })],
}
export const HINDI: Invite = {
  ...WEDDING,
  lang: 'hi',
  a: 'कबीर',
  b: 'रिया',
  hosts: 'श्रीमती कमला और श्री मोहन मल्होत्रा',
  message: 'भूख लेकर आइए, जल्दी आइए, और नाचने वाले जूते पहनकर आइए।',
  story: [{ title: 'शुरुआत', text: 'बारिश, एक ऑटो, एक छाता, और लंबी बहस कि पहले कौन उतरेगा।' }],
  guest: { name: 'शर्मा जी', whole: true, seats: 4 },
  fns: WEDDING.fns.map((x) => ({
    ...x,
    place: 'मल्होत्रा निवास',
    addr: '14 सिविल लाइंस, जयपुर',
    dress: x.dress && 'कुछ चमकीला',
    note: undefined,
  })),
}
/** Long names, many functions, a correction and a cancelled one. */
export const LONG: Invite = {
  ...WEDDING,
  a: 'Venkatanarasimhan',
  b: 'Priyadarshini',
  hosts: 'Dr. Meenakshi Raghunathan and Shri Krishnamoorthy Subramaniam',
  fns: [
    f('roka01', 'roka', -4, '12:00', 'Home', 'Delhi', { off: true }),
    ...WEDDING.fns.map((x, i) =>
      i === 3
        ? { ...x, place: 'The Grand Imperial Convention Centre and Lawns', was: { place: 'Samode Bagh', time: '7 pm' } }
        : x,
    ),
  ],
}
/** The least a host can give. */
export const MIN: Invite = {
  kind: 'wedding',
  lang: 'en',
  a: 'Dev',
  b: 'Ira',
  story: [],
  photos: [],
  fns: [{ id: 'weddi1', kind: 'wedding', name: '', date: day(0) }],
}
/** Wide letters: names that are short in signs and long on paper. */
export const WIDE: Invite = { ...WEDDING, a: 'Mohammad', b: 'Waseema' }
export const FIXTURES: Record<string, Invite> = {
  wide: WIDE,
  wedding: WEDDING,
  nikah: NIKAH,
  south: SOUTH,
  church: CHURCH,
  sikh: SIKH,
  birthday: BIRTHDAY,
  kid: KID,
  baby: BABY,
  home: HOME,
  puja: PUJA,
  anniversary: ANNIVERSARY,
  engaged: ENGAGED,
  hi: HINDI,
  long: LONG,
  min: MIN,
}
