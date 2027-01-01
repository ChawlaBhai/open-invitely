import {
  ANNIVERSARY,
  BABY,
  BIRTHDAY,
  CHURCH,
  ENGAGED,
  HINDI,
  HOME,
  KID,
  NIKAH,
  PUJA,
  SIKH,
  SOUTH,
  WEDDING,
} from '../templates/fixtures'
import type { Invite, Kind, WorldMeta } from '../templates/kit'
const BY: Record<Kind, Invite> = {
  wedding: WEDDING,
  engagement: ENGAGED,
  birthday: BIRTHDAY,
  anniversary: ANNIVERSARY,
  baby: BABY,
  housewarming: HOME,
  puja: PUJA,
  party: { ...BIRTHDAY, kind: 'party', age: undefined, story: [] },
}
/** Worlds for children show a child's birthday. */
const KIDS = /jungle|kid/
const HI: Record<string, Partial<Invite>> = {
  Zaid: { a: 'ज़ैद', b: 'सना', hosts: 'श्री और श्रीमती इम्तियाज़ सिद्दीक़ी', message: 'आपके बिना रौनक अधूरी है।' },
  Karthik: { a: 'कार्तिक', b: 'अंजलि', hosts: 'लक्ष्मी और वेंकटेशन' },
  Daniel: { a: 'डेनियल', b: 'मारिया', hosts: 'फ़र्नांडिस परिवार' },
  Harman: { a: 'हरमन', b: 'सिमरन', hosts: 'स. गुरदीप सिंह और परिवार' },
  Zara: { a: 'ज़ारा', message: 'जैसे हैं, वैसे ही आइए।' },
  Vivaan: { a: 'विवान', message: 'केक होगा, झूला होगा। जूते बाहर।' },
  Meera: { a: 'मीरा', b: 'अर्जुन', message: 'नन्हे क़दम आने वाले हैं।' },
  Nisha: { a: 'निशा', b: 'राहुल', message: 'रंग लगभग सूख गया है।' },
  'The Iyer family': { a: 'अय्यर परिवार', message: 'आरती के बाद प्रसाद और भोजन।' },
  Sunita: { a: 'सुनीता', b: 'राकेश', hosts: 'उनके बच्चे', message: 'पच्चीस साल, और नमक अब भी नहीं मिलता।' },
  Kabir: { a: 'कबीर', b: 'रिया' },
}
/** Made-up people that suit a world. Used in previews, and always labelled as made-up where a person sees them. */
export function sampleFor(
  m: Pick<WorldMeta, 'id' | 'kinds' | 'tags'> | undefined,
  lang: 'en' | 'hi' = 'en',
  kind?: Kind,
): Invite {
  const k = kind && (!m || m.kinds.includes(kind)) ? kind : (m?.kinds[0] ?? 'wedding'),
    has = (x: string) => m?.tags.includes(x as never)
  // only invitations about a couple show pictures, so that both kinds are seen: with and without
  const w =
    k === 'wedding'
      ? has('nikah')
        ? NIKAH
        : has('south')
          ? SOUTH
          : has('sikh')
            ? SIKH
            : has('christian')
              ? CHURCH
              : WEDDING
      : k === 'birthday' && m && KIDS.test(m.id)
        ? KID
        : BY[k]
  const v = w.b && k !== 'baby' && k !== 'housewarming' ? w : { ...w, photos: [] }
  if (lang === 'en') return v
  if (w === WEDDING) return HINDI
  const h = HI[v.a] ?? {}
  return {
    ...v,
    message: 'आप आएँगे, तभी रंग जमेगा।',
    ...h,
    lang: 'hi',
    story: v.story.length ? HINDI.story : [],
    guest: HINDI.guest,
    fns: v.fns.map((f) => ({
      ...f,
      place: 'हमारा घर',
      addr: 'गली नंबर 4, सिविल लाइंस',
      dress: f.dress && 'कुछ चमकीला',
      note: undefined,
    })),
  }
}
