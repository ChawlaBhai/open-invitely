import { t } from './i18n'
import type { EventData, Family, Slip } from '../shared/fields.mjs'
export class Trouble extends Error {
  constructor(
    public status: number,
    public code: string,
    public fn?: string,
  ) {
    super(code)
  }
}
/** What the server tells whoever holds a key. A helper gets less. */
export interface View {
  role: 'host' | 'helper'
  me?: string
  id?: string
  data: EventData
  ending: string
  slips: Record<string, Slip>
  rev: number
  families: Family[]
  keepUntil: number
  photos?: { id: string; url: string }[]
  face?: boolean
  open?: { on: boolean; fns: string[]; link: string }
  limits?: { families: number; helpers: number; open: number }
  /** Can this server make the story image and the PDF? It needs Chrome for that. */
  stills?: boolean
  helpers?: { id: string; name: string; key: string }[]
  made?: string[]
}
/** status 0 is "no internet". */
export async function call<T = View>(
  method: string,
  path: string,
  { key, json, body, wait = 30_000 }: { key?: string; json?: unknown; body?: Blob; wait?: number } = {},
): Promise<T> {
  const stop = new AbortController(),
    timer = setTimeout(() => stop.abort(), wait)
  let r: Response
  try {
    r = await fetch('/api/' + path, {
      method,
      cache: 'no-store',
      signal: stop.signal,
      headers: {
        ...(json ? { 'content-type': 'application/json' } : body ? { 'content-type': 'image/jpeg' } : {}),
        ...(key ? { authorization: 'Bearer ' + key } : {}),
      },
      body: json ? JSON.stringify(json) : body,
    })
  } catch {
    throw new Trouble(0, 'offline')
  } finally {
    clearTimeout(timer)
  }
  let j
  try {
    j = await r.json()
  } catch {
    throw new Trouble(r.ok ? 502 : r.status, 'again')
  }
  if (!r.ok) {
    throw new Trouble(r.status, j.error ?? 'again', j.fn)
  }
  return j
}
const WRONG: Record<string, [string, string]> = {
  design: ['Pick a world first.', 'पहले एक दुनिया चुनिए।'],
  kind: ['Tell us what you are celebrating.', 'बताइए, जश्न किसका है।'],
  a: ['A name is missing.', 'नाम लिखना बाकी है।'],
  b: ['The second name is missing.', 'दूसरा नाम लिखना बाकी है।'],
  age: ['The age should be between 1 and 120.', 'उम्र 1 से 120 के बीच लिखिए।'],
  fns: ['Add at least one function.', 'कम से कम एक कार्यक्रम जोड़िए।'],
  many: ['Twelve functions is the most.', 'बारह कार्यक्रम तक जोड़ सकते हैं।'],
  name: ['Please write a name.', 'नाम लिखिए।'],
  date: ['Which day? The date is missing.', 'किस दिन? तारीख़ बाकी है।'],
  past: ['That date has gone by.', 'यह तारीख़ बीत चुकी है।'],
  far: ['That is more than three years away.', 'यह तारीख़ तीन साल से भी दूर है।'],
  time: ['Please check the time.', 'समय देख लीजिए।'],
  map: ['Paste a link from Google Maps or Apple Maps.', 'Google Maps या Apple Maps का लिंक चिपकाइए।'],
  replyBy: ['Please check the last day for replies.', 'जवाब की आख़िरी तारीख़ देख लीजिए।'],
  offline: [
    'No internet just now. Everything is safe on this phone. Try again in a moment.',
    'अभी इंटरनेट नहीं है। सब कुछ इसी फ़ोन पर सुरक्षित है। थोड़ी देर में फिर कोशिश कीजिए।',
  ],
  slow: ['That was quick. Give it a minute and try again.', 'थोड़ा रुकिए, एक मिनट बाद फिर कोशिश कीजिए।'],
  today: ['That is a lot for one day. Please carry on tomorrow.', 'आज के लिए इतना ही। बाकी कल कीजिए।'],
  older: [
    'This was changed on another device just now. The newest version is here. Please make your change again.',
    'यह अभी किसी और फ़ोन या लैपटॉप से बदला गया है। नया वाला यहाँ आ गया है, अपना बदलाव फिर से कीजिए।',
  ],
  gone: [
    'This is not on the server any more. It was deleted, or its time was over.',
    'यह अब सर्वर पर नहीं है। या तो मिटाया गया, या इसका समय पूरा हो गया।',
  ],
  again: ['That did not work. Please try once more.', 'नहीं हो पाया। एक बार फिर कोशिश कीजिए।'],
  shape: ['Something is missing. Please check and try again.', 'कुछ छूट गया है। देखकर फिर से कोशिश कीजिए।'],
  family: ['Please check the name and the functions.', 'नाम और कार्यक्रम देख लीजिए।'],
  families: ['That is more families than this invitation can hold.', 'इस न्योते में इतने परिवार नहीं आते।'],
  helpers: ['That is as many helpers as one invitation can have.', 'एक न्योते में इतने ही मददगार हो सकते हैं।'],
  big: ['That is too large.', 'यह बहुत बड़ा है।'],
  picture: [
    'That picture could not be read. A normal photo from your gallery will work.',
    'यह तस्वीर पढ़ी नहीं जा सकी। गैलरी की कोई आम फ़ोटो चल जाएगी।',
  ],
  photos: [
    'Twelve photos is the most. Take one out to add another.',
    'बारह तस्वीरें तक रख सकते हैं। एक हटाइए, फिर नई जोड़िए।',
  ],
  full: [
    'The server has no room for more photos. Your invitation works without them. Please try the photos again later.',
    'सर्वर पर तस्वीरों की जगह भर गई है। न्योता इनके बिना भी चलता है। तस्वीरें बाद में जोड़ लीजिए।',
  ],
  stills: [
    'Ten new pictures a day is the most for one event. The ones you made still open.',
    'एक दिन में दस नई तस्वीरें बन सकती हैं। जो बन चुकी हैं, वे अब भी खुलेंगी।',
  ],
  browser: [
    'The server could not make the picture just now. Try again in a minute. The link works as always.',
    'सर्वर अभी तस्वीर नहीं बना पाया। एक मिनट बाद फिर कोशिश कीजिए। लिंक हमेशा की तरह चलता है।',
  ],
  heavy: [
    'That picture came out too large. Try it with fewer photos.',
    'तस्वीर बहुत बड़ी बन गई। कम फ़ोटो के साथ कोशिश कीजिए।',
  ],
}
export const wrong = (code: string) => {
  const w = WRONG[code] ?? WRONG.again
  return t(w[0], w[1])
}
export const say = (e: unknown) => wrong(e instanceof Trouble ? e.code : 'again')
