/** Everything you are likely to change first. The server and the page both read it from here. */

/** The name on the page, in titles and in calendar entries. */
export const NAME = 'Invitely'
/** Who runs this copy and how to reach them, shown on the privacy page. Empty: the page says "whoever runs this copy". */
export const OWNER = ''
/** Put in front of a guest's number when it is typed without a country code. 91 is India. */
export const COUNTRY_CODE = '91'

/** What one event may hold. `open` is the number of replies through the open link for groups. */
export const LIMITS = { families: 1500, helpers: 12, open: 500 }
/** Everything about an event is deleted this many days after its last function. */
export const KEEP_DAYS = 90
/** Pictures. `client` is what the phone aims for in bytes, `server` is what the server refuses above. */
export const PHOTO = { most: 12, side: 1400, client: 220_000, server: 260_000 }
/** The picture a chat app shows next to a link. */
export const FACE = { w: 1200, h: 630, server: 140_000 }
/** All files of all events together, in bytes. */
export const STORAGE_CAP = 3_000_000_000
/** Per address and day. `stills` is per event and day: each one opens a browser. */
export const A_DAY = { photos: 60, faces: 60, starts: 20, stills: 10 }
/** A story image or a PDF is kept this many days, and is never larger than this many bytes. */
export const STILL_DAYS = 7,
  STILL_MAX = 9_000_000
