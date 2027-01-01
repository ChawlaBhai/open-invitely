/** The host's room. Four doors: who is asked, who comes, the invitation itself, and everything to share or keep. A helper sees the first one, with their own families only. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  BookUser,
  Check,
  FileUp,
  ChevronRight,
  ClipboardList,
  Copy,
  Download,
  FileText,
  HandHeart,
  Image as ImageIcon,
  KeyRound,
  Link2,
  MessageSquareQuote,
  Printer,
  QrCode,
  RefreshCw,
  Search,
  Send,
  Share2,
  Smartphone,
  Trash2,
  UserPlus,
  Users,
  UtensilsCrossed,
  WandSparkles,
} from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import { NAME } from '../shared/config.mjs'
import { cleanEvent, count, ending, type EventData, type Family } from '../shared/fields.mjs'
import { fnName, title } from '../shared/names.mjs'
import { day, shortDay, time, today } from '../shared/when.mjs'
import { Trouble, call, say, wrong, type View } from './api'
import { COLOR, Functions, Heads, Names, Photos, Story, Words, WorldPick, type Bad } from './editor'
import { face } from './face'
import { LANG, t } from './i18n'
import { Live, preview } from './Live'
import {
  LISTS,
  caterer,
  csv,
  download,
  keyLink,
  linkOf,
  message,
  openLink,
  openMessage,
  parse,
  saveFile,
  wa,
  type Run,
} from './messages'
import {
  add,
  byKey,
  drop,
  get,
  markOf,
  numbers,
  put,
  shrink,
  unfiled,
  useItem,
  waiting,
  type Draft,
  type Item,
} from './store'
import {
  Btn,
  Chips,
  Field,
  Go,
  Nav,
  Rise,
  Sheet,
  Sure,
  Switch,
  Tick,
  WaIcon,
  buzz,
  copy,
  cx,
  toast,
  useTitle,
} from './ui'
import { WORLDS, world, worldName } from './worlds'

/** `quiet`: whoever asked says it themselves when another device was quicker. */
type Api = (method: string, path: string, json?: unknown, quiet?: boolean) => Promise<View>
interface P {
  v: View
  it: Item
  api: Api
  load: () => Promise<void>
}
const ppl = (n: number) => (n === 1 ? t('1 person', '1 व्यक्ति') : t(`${n} people`, `${n} लोग`)),
  fams = (n: number) => (n === 1 ? t('1 family', '1 परिवार') : t(`${n} families`, `${n} परिवार`)),
  famsO = (n: number) => (n === 1 ? '1 परिवार' : `${n} परिवारों`)
/** The function the event is named after: its day is the one to print under "…'s wedding". */
const MAIN = [
  'wedding',
  'pheras',
  'muhurtham',
  'nikah',
  'anandkaraj',
  'ceremony',
  'engagement',
  'party',
  'puja',
  'godhbharai',
  'naming',
  'grihapravesh',
  'dinner',
]
const TABS = [
  ['guests', 'Guests', 'मेहमान', Users],
  ['count', 'Head count', 'गिनती', UtensilsCrossed],
  ['invite', 'Invitation', 'न्योता', WandSparkles],
  ['share', 'Share', 'बाँटिए', Share2],
] as const

export default function Room() {
  const go = useNavigate(),
    [q, setQ] = useSearchParams(),
    x = q.get('x'),
    it = useItem(x),
    id = it?.id ?? null,
    [v, setV] = useState<View | null>(null),
    [bad, setBad] = useState(''),
    tab = q.get('t') ?? 'guests',
    drawing = useRef('')
  // the key arrives behind the # so that no server ever sees it, and leaves the address bar at once
  useEffect(() => {
    const m = /^#k=([\w-]{43})$/.exec(location.hash)
    if (m) {
      const had = byKey(m[1])?.id ?? add({ key: m[1], made: true, kept: true })
      go('/e?x=' + had, { replace: true })
    }
  }, [])
  const take = useCallback(
    (r: View) => {
      setV(r)
      setBad('')
      const now = id && get(id)
      if (now) {
        const name = title(r.data, LANG)
        if (now.title !== name || now.design !== r.data.design || now.role !== r.role)
          put(id, { title: name, design: r.data.design, role: r.role, made: true })
      }
    },
    [id],
  )
  const api: Api = useCallback(
    async (method, path, json, quiet) => {
      try {
        const r = await call(method, path, { key: get(id)!.key, json })
        if (r.role) take(r)
        return r
      } catch (e) {
        const older = e instanceof Trouble && e.code === 'older'
        if (!(older && quiet)) toast(say(e), older)
        if (e instanceof Trouble && e.code === 'older')
          call('GET', 'event', { key: get(id)!.key })
            .then(take)
            .catch(() => {})
        if (e instanceof Trouble && e.code === 'gone' && path === 'event') setBad('gone')
        throw e
      }
    },
    [id, take],
  )
  const load = useCallback(async () => {
    if (!id || !get(id)) return
    try {
      take(await call('GET', 'event', { key: get(id)!.key }))
    } catch (e) {
      setBad(e instanceof Trouble ? e.code : 'again')
    }
  }, [id, take])
  useEffect(() => {
    load()
    const on = () => {
      if (!document.hidden && !document.querySelector('dialog[open]')) load()
    }
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [load])
  // the picture WhatsApp shows is drawn here, once for each set of names and world
  useEffect(() => {
    if (!v || v.role !== 'host' || v.face) return
    const k = [v.data.design, v.data.a, v.data.b, v.data.lang].join('|')
    if (drawing.current === k) return
    drawing.current = k
    const key = get(id)!.key
    face(v.data)
      .then((b) => call('PUT', 'event/face', { key, body: b }))
      .then(() => setV((o) => (o ? { ...o, face: true } : o)))
      .catch(() => {
        /* then the picture of the world itself is shown */
      })
  }, [v])
  useTitle(v ? title(v.data, LANG) : t('Your event', 'आपका जश्न'))
  if (!it || bad === 'gone')
    return (
      <>
        <Nav />
        <main className="mine" id="main">
          <h1>{bad ? t('It is gone', 'यह अब नहीं है') : t('Nothing here yet', 'यहाँ अभी कुछ नहीं')}</h1>
          <p className="lead">
            {bad
              ? wrong('gone')
              : t(
                  'This browser has no key for it. Open its key link here, or bring in its saved file under My invites.',
                  'इस ब्राउज़र के पास इसकी चाबी नहीं है। इसका चाबी वाला लिंक यहाँ खोलिए, या “मेरे न्योते” में रखी हुई फ़ाइल लाइए।',
                )}
          </p>
          <p className="rowp">
            <Go to="/create">{t('Make one', 'बनाइए')}</Go>
            <Go to="/mine" kind="line">
              {t('My invites', 'मेरे न्योते')}
            </Go>
            {it && (
              <Btn
                kind="plain"
                onClick={() => {
                  drop(it.id)
                  go('/mine')
                }}
              >
                {t('Forget it on this phone', 'इस फ़ोन से हटाइए')}
              </Btn>
            )}
          </p>
        </main>
      </>
    )
  if (!v)
    return (
      <>
        <Nav quiet />
        <main className="mine" id="main">
          {bad ? (
            <>
              <h1>{t('One moment', 'एक पल')}</h1>
              <p className="lead">{wrong(bad)}</p>
              <Btn onClick={load}>
                <RefreshCw size={18} />
                {t('Try again', 'फिर कोशिश कीजिए')}
              </Btn>
            </>
          ) : (
            <div className="making in" role="status">
              <i />
              <p>{t('Fetching your event', 'आपका जश्न ला रहे हैं')}</p>
            </div>
          )}
        </main>
      </>
    )
  const host = v.role === 'host',
    p: P = { v, it, api, load },
    asks = v.families.filter((f) => f.reply?.asks).length,
    at = host && TABS.some(([k]) => k === tab) ? tab : 'guests'
  return (
    <div className="room" style={{ '--a': world(v.data.design)?.accent } as React.CSSProperties}>
      <Nav quiet>
        <Link to="/mine" className="back-mine">
          {t('My invites', 'मेरे न्योते')}
        </Link>
      </Nav>
      <header className="room-h">
        <h1>{title(v.data, LANG)}</h1>
        <p>
          {host ? (
            <Pulse v={v} />
          ) : (
            t(
              `${v.me}, you are helping. You see only the families you add.`,
              `${v.me}, आप मदद कर रहे हैं। आपको सिर्फ़ अपने जोड़े परिवार दिखते हैं।`,
            )
          )}
        </p>
      </header>
      {host && (
        <nav className="tabs" aria-label={t('Rooms', 'कमरे')}>
          {TABS.map(([k, en, hi, I]) => (
            <button
              type="button"
              key={k}
              data-t={k}
              aria-current={at === k ? 'page' : undefined}
              onClick={() => {
                setQ({ x: x!, t: k }, { replace: true })
                scrollTo(0, 0)
              }}
            >
              <I size={22} />
              <span>{t(en, hi)}</span>
              {k === 'count' && asks > 0 && <i>{asks}</i>}
            </button>
          ))}
        </nav>
      )}
      <main className="room-in" id="main" key={at}>
        {at === 'guests' ? (
          <Guests {...p} />
        ) : at === 'count' ? (
          <Counting {...p} />
        ) : at === 'invite' ? (
          <Change {...p} />
        ) : (
          <Keep {...p} />
        )}
      </main>
      {q.has('new') && host && <Fresh it={it} v={v} close={() => setQ({ x: x! }, { replace: true })} />}
    </div>
  )
}
function Pulse({ v }: { v: View }) {
  const n = v.families.length,
    s = v.families.filter((f) => f.sent).length,
    r = v.families.filter((f) => f.reply).length
  if (!n) {
    const live = v.data.fns.filter((f) => !f.off),
      main = MAIN.map((k) => live.find((f) => f.kind === k)).find(Boolean) ?? live[0] ?? v.data.fns[0],
      a = live[0]?.date,
      z = live.at(-1)?.date
    if (!main) return null
    return (
      <>
        {live.length > 1 ? (
          <>
            {fnName(main, LANG)}: {shortDay(main.date, LANG)}
            <span className="pulse-more">
              {a === z
                ? t(`${live.length} functions that day`, `उसी दिन ${live.length} कार्यक्रम`)
                : t(
                    `${live.length} functions, ${shortDay(a!, LANG)} to ${shortDay(z!, LANG)}`,
                    `${live.length} कार्यक्रम, ${shortDay(a!, LANG)} से ${shortDay(z!, LANG)} तक`,
                  )}
            </span>
          </>
        ) : (
          shortDay(main.date, LANG)
        )}
      </>
    )
  }
  return (
    <span className="pulse">
      <b>
        {s}/{n}
      </b>{' '}
      {t('sent', 'भेजे')} <i style={{ '--k': s / n } as React.CSSProperties} /> <b>{r}</b> {t('replied', 'जवाब')}{' '}
      <i style={{ '--k': r / n } as React.CSSProperties} />
    </span>
  )
}

function Fresh({ it, v, close }: { it: Item; v: View; close: () => void }) {
  return (
    <Sheet
      title={t('It is ready', 'न्योता तैयार है')}
      close={close}
      foot={<Btn onClick={close}>{t('Now add the guests', 'अब मेहमान जोड़िए')}</Btn>}
    >
      <div className="fresh">
        <Confetti />
        <p className="fresh-n">{title(v.data, LANG)}</p>
        <p>
          <b>{t('This browser holds the only key to it.', 'इसकी अकेली चाबी इसी ब्राउज़र के पास है।')}</b>{' '}
          {t(
            'There is no account and no password. This link is the way back in from another phone or laptop, so send it to yourself.',
            'न कोई अकाउंट है, न पासवर्ड। किसी और फ़ोन या लैपटॉप से वापस आने का रास्ता यही लिंक है, इसलिए इसे ख़ुद को भेज दीजिए।',
          )}
        </p>
        <KeyBtns it={it} v={v} />
      </div>
    </Sheet>
  )
}
const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {Array.from({ length: 26 }, (_, i) => (
      <i
        key={i}
        style={
          {
            '--x': `${(i * 37) % 100}%`,
            '--d': `${(i % 9) * 90}ms`,
            '--r': `${(i * 83) % 360}deg`,
            background: ['#ffd93d', '#ff9a3d', '#ff5c7a', '#b66bff', '#5fd38d'][i % 5],
          } as React.CSSProperties
        }
      />
    ))}
  </div>
)
function KeyBtns({ it, v }: { it: Item; v: View }) {
  return (
    <div className="rowp">
      <a
        className="btn b-wa"
        target="_blank"
        rel="noreferrer noopener"
        href={wa(
          '',
          t(
            `My key for “${title(v.data, LANG)}” on ${NAME}. Whoever has this can change everything, so I will not forward it.`,
            `“${title(v.data, LANG)}” की मेरी ${NAME} चाबी। जिसके पास यह है वह सब कुछ बदल सकता है, इसलिए किसी को आगे नहीं भेजूँगा।`,
          ) +
            '\n' +
            keyLink(it.key),
        )}
        onClick={() => put(it.id, { kept: true })}
      >
        <WaIcon />
        {t('Send it to myself', 'ख़ुद को भेजिए')}
      </a>
      <Btn
        kind="line"
        onClick={() => {
          copy(keyLink(it.key))
          put(it.id, { kept: true })
        }}
      >
        <Copy size={18} />
        {t('Copy', 'कॉपी')}
      </Btn>
    </div>
  )
}

/** ---- guests */
const stateOf = (f: Family): [string, string] => {
  if (!f.reply)
    return f.nudged
      ? [t('Reminded, no reply yet', 'याद दिलाया, जवाब बाकी'), 'wait']
      : f.sent
        ? [t('Sent, no reply yet', 'भेज दिया, जवाब बाकी'), 'wait']
        : [t('Not sent', 'नहीं भेजा'), 'new']
  const n = Math.max(0, ...Object.values(f.reply.n)),
    s = f.seats ? Math.min(n, f.seats) : n
  return [
    (s ? t(`${s} coming`, `${s} आएँगे`) : t('Not coming', 'नहीं आएँगे')) +
      (f.reply.asks ? t(`, asks for ${f.reply.asks} more`, `, ${f.reply.asks} और के लिए पूछा`) : ''),
    s ? 'yes' : 'no',
  ]
}
const Dots = ({ v, fns }: { v: View; fns: string[] }) => (
  <span className="fdots">
    {v.data.fns
      .filter((f) => fns.includes(f.id))
      .map((f) => (
        <i key={f.id} title={fnName(f, LANG)} style={{ background: COLOR[f.kind] ?? '#c9b8ff' }}>
          {fnName(f, LANG)}
        </i>
      ))}
  </span>
)
function Guests({ v, it, api }: P) {
  const [show, setShow] = useState<'all' | Run | 'yes'>('all'),
    [find, setFind] = useState(''),
    [open, setOpen] = useState<string | null>(null),
    [adding, setAdding] = useState(false),
    [run, setRun] = useState<Run | null>(null)
  const n = {
      send: v.families.filter(LISTS.send(v)).length,
      wait: v.families.filter(LISTS.wait(v)).length,
      tell: v.families.filter(LISTS.tell(v)).length,
    },
    now = open && v.families.find((f) => f.id === open)
  const list = v.families
      .filter(
        (f) =>
          (show === 'all' ? true : show === 'yes' ? !!f.reply : LISTS[show](v)(f)) &&
          (!find || f.name.toLowerCase().includes(find.toLowerCase())),
      )
      .sort((a, b) => (show === 'all' ? b.made - a.made : 0)),
    first: Run | null = n.tell ? 'tell' : n.send ? 'send' : n.wait ? 'wait' : null
  if (!v.families.length)
    return (
      <>
        <div className="empty">
          <h2>{t('Who should come?', 'कौन-कौन आएगा?')}</h2>
          <p>
            {t(
              'Add a family, tick the functions they are invited to, and send them their own link. They see only those functions, nothing else.',
              'एक परिवार जोड़िए, जिन कार्यक्रमों में बुलावा है उन पर निशान लगाइए, और उनका अपना लिंक भेजिए। उन्हें सिर्फ़ वही दिखेगा।',
            )}
          </p>
          <Btn kind="glow" size="big" onClick={() => setAdding(true)}>
            <UserPlus size={22} />
            {t('Add the first ones', 'पहले मेहमान जोड़िए')}
          </Btn>
        </div>
        {adding && <AddFams key="add" v={v} it={it} api={api} close={() => setAdding(false)} />}
      </>
    )
  return (
    <>
      {first && (
        <button
          type="button"
          className={cx('nextup', first)}
          onClick={() => {
            buzz()
            setRun(first)
          }}
        >
          <span>
            <b>
              {first === 'tell'
                ? t(`Tell ${fams(n.tell)} what changed`, `${famsO(n.tell)} को बदलाव बताइए`)
                : first === 'send'
                  ? t(`Send ${n.send === 1 ? 'the last one' : `${n.send} invitations`}`, `${n.send} न्योते भेजिए`)
                  : t(`Remind ${fams(n.wait)}`, `${famsO(n.wait)} को याद दिलाइए`)}
            </b>
            <span>{t('One after another. The message is already written.', 'एक के बाद एक। संदेश पहले से लिखा है।')}</span>
          </span>
          <Send size={26} />
        </button>
      )}
      <div className="gbar">
        <div className="chips scroll" role="group" aria-label={t('Show', 'दिखाइए')}>
          {(
            [
              ['all', t('All', 'सब'), v.families.length],
              ['send', t('To send', 'भेजने हैं'), n.send],
              ['wait', t('No reply', 'जवाब बाकी'), n.wait],
              ['tell', t('To tell', 'बताना है'), n.tell],
              ['yes', t('Replied', 'जवाब आया'), v.families.filter((f) => f.reply).length],
            ] as const
          )
            .filter(([k, , c]) => k === 'all' || c)
            .map(([k, s, c]) => (
              <button type="button" key={k} className="chip" aria-pressed={show === k} onClick={() => setShow(k)}>
                {s} <b>{c}</b>
              </button>
            ))}
        </div>
        <Btn kind="main" onClick={() => setAdding(true)}>
          <UserPlus size={20} />
          {t('Add', 'जोड़िए')}
        </Btn>
      </div>
      {v.role === 'host' && v.families.some((f) => !f.walkin) && !Object.values(it.phones).some((p) => p.trim()) && (
        <Numbers it={it} />
      )}
      {v.role === 'host' && unfiled(it) && <KeepNumbers v={v} it={it} />}
      {v.families.length > 7 && (
        <label className="find">
          <Search size={19} />
          <input
            type="search"
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder={t('Find a name', 'नाम ढूँढिए')}
            aria-label={t('Find a name', 'नाम ढूँढिए')}
          />
        </label>
      )}
      <ul className="flist">
        {list.map((f) => {
          const [s, c] = stateOf(f),
            who = v.helpers?.find((h) => h.id === f.helper)?.name,
            k: Run = LISTS.tell(v)(f) ? 'tell' : f.sent && !f.reply ? 'wait' : 'send'
          return (
            <li key={f.id} className={'frow ' + c}>
              <button type="button" onClick={() => setOpen(f.id)}>
                <b>
                  {f.name}
                  {f.whole && <small>{t(' and family', ' सपरिवार')}</small>}
                </b>
                <span className="st">
                  <i />
                  {s}
                  {f.walkin && ` · ${t('open link', 'खुला लिंक')}`}
                  {who && ` · ${t(`by ${who}`, `${who} से`)}`}
                </span>
                <Dots v={v} fns={f.fns} />
              </button>
              {!f.walkin &&
                (!f.sent || k === 'tell' ? (
                  <a
                    className="btn b-wa small"
                    target="_blank"
                    rel="noreferrer noopener"
                    href={wa(it.phones[f.id] ?? '', message(v, f, k))}
                    aria-label={`${k === 'tell' ? t('Tell', 'बताइए') : t('Send', 'भेजिए')}: ${f.name}`}
                    onClick={() => {
                      setTimeout(
                        () =>
                          api('POST', 'event/family/' + f.id, { mark: k === 'tell' ? 'told' : 'sent' }).catch(() => {}),
                        60,
                      )
                    }}
                  >
                    <WaIcon size={19} />
                    {k === 'tell' ? t('Tell', 'बताइए') : t('Send', 'भेजिए')}
                  </a>
                ) : (
                  <ChevronRight size={22} className="dim" />
                ))}
            </li>
          )
        })}
      </ul>
      {!list.length && <p className="lead">{t('Nobody here.', 'यहाँ कोई नहीं।')}</p>}
      {adding && <AddFams key="add" v={v} it={it} api={api} close={() => setAdding(false)} />}
      {now && <OneFam key={now.id} f={now} v={v} it={it} api={api} close={() => setOpen(null)} />}
      {run && <SendRun v={v} it={it} api={api} run={run} close={() => setRun(null)} />}
    </>
  )
}
/** Numbers were added or changed and no file has been saved since. Said quietly under the list, with the one tap that keeps them; it goes away when the file is saved. */
function KeepNumbers({ v, it }: { v: View; it: Item }) {
  const n = numbers(it)
  return (
    <div className="keepn" role="status">
      <p>
        {n === 1
          ? t(
              '1 WhatsApp number is on this phone only. We never get it, so if this phone is lost or its browser is cleared, it is gone. ',
              '1 WhatsApp नंबर सिर्फ़ इसी फ़ोन पर है। वह हम तक कभी नहीं आता, इसलिए यह फ़ोन खो जाए या इसका ब्राउज़र ख़ाली हो जाए, तो वह भी चला जाएगा। ',
            )
          : t(
              `${n} WhatsApp numbers are on this phone only. We never get them, so if this phone is lost or its browser is cleared, they are gone. `,
              `${n} WhatsApp नंबर सिर्फ़ इसी फ़ोन पर हैं। वे हम तक कभी नहीं आते, इसलिए यह फ़ोन खो जाए या इसका ब्राउज़र ख़ाली हो जाए, तो वे भी चले जाएँगे। `,
            )}
        {it.filed
          ? t('The file you saved does not have the newest ones.', 'आपकी रखी फ़ाइल में नए वाले नहीं हैं।')
          : t('Save them in a file and they are safe.', 'इन्हें फ़ाइल में रख लीजिए, फिर ये सुरक्षित हैं।')}
      </p>
      <Btn
        kind="line"
        size="small"
        onClick={() => {
          saveFile(v, it)
          toast(
            t('File saved. Keep it where you will find it again.', 'फ़ाइल रख ली। इसे ऐसी जगह रखिए जहाँ दोबारा मिल जाए।'),
          )
        }}
      >
        <Download size={17} />
        {t('Save the file', 'फ़ाइल रखिए')}
      </Btn>
    </div>
  )
}
/** What deleting or forgetting an invitation takes from this phone besides: the guests' numbers. With the way to keep them first. */
function NumbersGo({ v, it }: { v: View; it: Item }) {
  const n = numbers(it),
    [done, setDone] = useState(false)
  if (!n) return null
  return (
    <div className="keepn">
      <p>
        {n === 1
          ? t(
              '1 WhatsApp number on this phone goes too, and it is nowhere else. A file keeps the names and numbers for you to read.',
              'इस फ़ोन का 1 WhatsApp नंबर भी चला जाएगा, और वह कहीं और नहीं है। फ़ाइल में नाम और नंबर आपके पढ़ने के लिए रह जाते हैं।',
            )
          : t(
              `${n} WhatsApp numbers on this phone go too, and they are nowhere else. A file keeps the names and numbers for you to read.`,
              `इस फ़ोन के ${n} WhatsApp नंबर भी चले जाएँगे, और वे कहीं और नहीं हैं। फ़ाइल में नाम और नंबर आपके पढ़ने के लिए रह जाते हैं।`,
            )}
      </p>
      <Btn
        kind="line"
        size="small"
        onClick={() => {
          saveFile(v, it)
          setDone(true)
        }}
      >
        <Download size={17} />
        {done ? t('File saved', 'फ़ाइल रख ली') : t('Save the file first', 'पहले फ़ाइल रखिए')}
      </Btn>
    </div>
  )
}
/** Opened with a key link, the list comes along and the numbers do not: they were never sent anywhere. Said where it is noticed, with the way to bring them. */
function Numbers({ it }: { it: Item }) {
  const file = useRef<HTMLInputElement>(null)
  const bring = async (f?: File) => {
    if (!f) return
    try {
      const j = JSON.parse(await f.text())
      if (j.invitely !== 3 || j.key !== it.key) throw 0
      const phones: Record<string, string> = {}
      for (const x of j.families ?? [])
        if (typeof x.id === 'string' && typeof x.phone === 'string' && x.phone) phones[x.id] = x.phone.slice(0, 24)
      if (!Object.keys(phones).length) return toast(t('There are no numbers in this file.', 'इस फ़ाइल में कोई नंबर नहीं है।'))
      put(it.id, { phones, filed: markOf(phones) })
      toast(t('The numbers are on this phone now.', 'नंबर अब इस फ़ोन पर हैं।'))
    } catch {
      toast(t('This is not the file of this invitation.', 'यह इस न्योते की फ़ाइल नहीं है।'))
    }
  }
  return (
    <div className="numbers">
      <p>
        {t(
          'There are no WhatsApp numbers on this phone. They never reach the server: they stay on the phone they were typed on. If that was another phone, save the file there (under Share) and bring it in here. Or type them again. Without a number, WhatsApp asks you whom to send it to.',
          'इस फ़ोन पर कोई WhatsApp नंबर नहीं है। नंबर सर्वर पर कभी नहीं जाते: वे उसी फ़ोन पर रहते हैं जिस पर लिखे गए। वह कोई और फ़ोन था, तो वहाँ “बाँटिए” में जाकर फ़ाइल रखिए और यहाँ ले आइए। या नंबर फिर से लिख लीजिए। नंबर न हो, तो WhatsApp पूछेगा कि किसे भेजना है।',
        )}
      </p>
      <Btn kind="line" size="small" onClick={() => file.current?.click()}>
        <FileUp size={17} />
        {t('Bring in a saved file', 'रखी हुई फ़ाइल लाइए')}
      </Btn>
      <input
        ref={file}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          void bring(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </div>
  )
}
type FamDraft = { name: string; phone: string; whole: boolean; seats: number; fns: string[]; lang: string }
function FamFields({
  o,
  set,
  v,
  one,
  bad,
}: {
  o: FamDraft
  set: (p: Partial<FamDraft>) => void
  v: View
  one?: boolean
  bad?: string | null
}) {
  const live = v.data.fns.filter((f) => !f.off || o.fns.includes(f.id))
  return (
    <>
      {one && (
        <>
          <Field
            label={t('Name', 'नाम')}
            value={o.name}
            set={(name) => set({ name })}
            maxLength={60}
            placeholder={t('Sharma ji', 'शर्मा जी')}
            autoCapitalize="words"
            err={bad}
          />
          <Field
            label={t('WhatsApp number', 'WhatsApp नंबर')}
            opt
            type="tel"
            inputMode="tel"
            value={o.phone}
            set={(phone) => set({ phone })}
            maxLength={24}
            note={t('Stays on this phone. It is never sent to the server.', 'इसी फ़ोन पर रहता है। सर्वर पर कभी नहीं जाता।')}
          />
        </>
      )}
      {live.length > 1 && (
        <div className="chipset">
          <p className="lab">{t('Invited to', 'किसमें बुलावा है')}</p>
          <div className="fpick">
            {live.map((f) => {
              const on = o.fns.includes(f.id)
              return (
                <button
                  type="button"
                  key={f.id}
                  aria-pressed={on}
                  style={{ '--h': COLOR[f.kind] ?? '#c9b8ff' } as React.CSSProperties}
                  onClick={() => {
                    buzz(5)
                    set({ fns: v.data.fns.map((x) => x.id).filter((x) => (x === f.id ? !on : o.fns.includes(x))) })
                  }}
                >
                  <b>{fnName(f, LANG)}</b>
                  <span>{shortDay(f.date, LANG).split(',')[1]}</span>
                  <Check size={18} strokeWidth={3.2} />
                </button>
              )
            })}
          </div>
        </div>
      )}
      <Tick on={o.whole} set={(whole) => set({ whole })}>
        {t('Write “and family” after the name', 'नाम के बाद “सपरिवार” लिखिए')}
      </Tick>
      <div className="chipset">
        <p className="lab">{t('How many are you expecting?', 'कितने लोगों की उम्मीद है?')}</p>
        <Heads value={o.seats} set={(seats) => set({ seats })} />
        <p className="hint">
          {t('If they want to bring more, you are asked first.', 'वे ज़्यादा लोग लाना चाहें, तो पहले आपसे पूछा जाएगा।')}
        </p>
      </div>
      <Chips
        label={t('Their invitation is in', 'उनका न्योता इस भाषा में')}
        list={[
          [
            '',
            v.data.lang === 'hi'
              ? t('Hindi, as the others', 'हिन्दी, बाकी जैसा')
              : t('English, as the others', 'अंग्रेज़ी, बाकी जैसा'),
          ],
          v.data.lang === 'hi' ? ['en', 'English'] : ['hi', 'हिन्दी'],
        ]}
        value={o.lang === v.data.lang ? '' : o.lang}
        set={(lang) => set({ lang })}
      />
    </>
  )
}
function AddFams({ v, it, api, close }: { v: View; it: Item; api: Api; close: () => void }) {
  const [o, setO] = useState<FamDraft>(() => ({
      name: '',
      phone: '',
      whole: true,
      seats: 0,
      fns: v.data.fns.filter((f) => !f.off).map((f) => f.id),
      lang: '',
    })),
    [list, setList] = useState(false),
    [text, setText] = useState(''),
    [err, setErr] = useState(''),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(0),
    [again, setAgain] = useState(false),
    rows = useMemo(() => parse(text), [text]),
    noName = err === wrong('name')
  // a name that is on the list already, or stands twice in what was pasted, is left out unless the host wants it
  const marked = useMemo(() => {
      const same = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim(),
        had = new Set(v.families.map((f) => same(f.name))),
        met = new Set<string>()
      return rows.map((r) => {
        const k = same(r.name),
          why = had.has(k) ? 'had' : met.has(k) ? 'twice' : ''
        met.add(k)
        return { ...r, why }
      })
    }, [rows, v.families]),
    repeats = marked.filter((r) => r.why).length,
    adds = again ? marked : marked.filter((r) => !r.why)
  useEffect(() => {
    if (!err) return
    const e = document.querySelector('.addf .field.bad, .addf .say-bad')
    e?.scrollIntoView({ block: 'center' })
    if (noName) e?.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true })
  }, [err])
  const save = async (l: { name: string; phone: string; seats: number }[]) => {
    if (!l.length)
      return setErr(
        list && rows.length
          ? t(
              'Every name here is on your list already. To add them once more, tick the box under the names.',
              'ये सारे नाम पहले से सूची में हैं। फिर भी जोड़ने हों तो नामों के नीचे निशान लगाइए।',
            )
          : wrong('name'),
      )
    if (!o.fns.length) return setErr(t('Tick at least one function.', 'कम से कम एक कार्यक्रम चुनिए।'))
    setBusy(true)
    setErr('')
    // the form empties at the tap, not when the answer comes: the next name can be typed at once
    if (!list) {
      setO((n) => ({ ...n, name: '', phone: '', seats: 0 }))
      requestAnimationFrame(() => document.querySelector<HTMLInputElement>('.addf input')?.focus())
    }
    try {
      for (let i = 0; i < l.length; i += 50) {
        const part = l.slice(i, i + 50),
          r = await call('POST', 'event/families', {
            key: it.key,
            json: {
              list: part.map((x) => ({
                name: x.name,
                seats: x.seats || o.seats,
                whole: o.whole,
                fns: o.fns,
                lang: o.lang,
              })),
            },
          }),
          phones = { ...get(it.id)!.phones }
        r.made!.forEach((id, k) => {
          if (part[k].phone.trim()) phones[id] = part[k].phone.trim()
        })
        put(it.id, { phones })
      }
      await api('GET', 'event')
      setDone(done + l.length)
      buzz([10, 40, 10])
      if (list) close()
      toast(
        l.length === 1
          ? t(`${l[0].name} is on the list`, `${l[0].name} सूची में हैं`)
          : t(`${fams(l.length)} added`, `${fams(l.length)} जुड़ गए`),
      )
    } catch (e) {
      if (list) setErr(say(e))
      else {
        setErr(`${l[0].name}: ${say(e)}`)
        setO((n) => (n.name.trim() ? n : { ...n, name: l[0].name, phone: l[0].phone, seats: l[0].seats }))
      }
    }
    setBusy(false)
  }
  const book = 'contacts' in navigator && 'ContactsManager' in window
  const contacts = async () => {
    try {
      const l = await (
        navigator as unknown as {
          contacts: { select: (p: string[], o: object) => Promise<{ name?: string[]; tel?: string[] }[]> }
        }
      ).contacts.select(['name', 'tel'], { multiple: true })
      if (l.length) {
        setList(true)
        setText(l.map((c) => `${(c.name?.[0] ?? '').replace(/[,\n]/g, ' ')}, ${c.tel?.[0] ?? ''}`).join('\n'))
      }
    } catch {
      /* closed again */
    }
  }
  return (
    <Sheet
      title={t('Add guests', 'मेहमान जोड़िए')}
      close={close}
      foot={
        <>
          {done > 0 && (
            <Btn kind="line" onClick={close}>
              {t('That is all', 'बस इतने ही')}
            </Btn>
          )}
          <Btn disabled={busy} onClick={() => save(list ? adds : o.name.trim() ? [o] : [])}>
            {list
              ? adds.length
                ? t(`Add ${fams(adds.length)}`, `${fams(adds.length)} जोड़िए`)
                : t('Add them', 'सबको जोड़िए')
              : done
                ? t('Add this one too', 'इन्हें भी जोड़िए')
                : t('Add', 'जोड़िए')}
          </Btn>
        </>
      }
    >
      <form
        className="addf"
        onSubmit={(e) => {
          e.preventDefault()
          if (!list && o.name.trim()) save([o])
        }}
      >
        <Chips
          hide
          label={t('How', 'कैसे')}
          list={[
            ['1', t('One family', 'एक परिवार')],
            ['2', t('A whole list', 'पूरी सूची')],
          ]}
          value={list ? '2' : '1'}
          set={(x) => {
            setErr('')
            setList(x === '2')
          }}
        />
        {book && (
          <Btn kind="line" onClick={contacts}>
            <BookUser size={19} />
            {t('Pick from contacts', 'कॉन्टैक्ट से चुनिए')}
          </Btn>
        )}
        {list && (
          <>
            <Field
              label={t('One family on each line', 'एक पंक्ति में एक परिवार')}
              rows={6}
              value={text}
              set={setText}
              placeholder={t(
                'Sharma ji, 98765 43210, 4\nBua ji Bhopal\nRahul and Sneha, 2',
                'शर्मा जी, 98765 43210, 4\nबुआ जी भोपाल\nराहुल और स्नेहा, 2',
              )}
              note={t(
                'After the name you can write a number and how many. Numbers stay on this phone.',
                'नाम के बाद नंबर और कितने लोग, यह भी लिख सकते हैं। नंबर इसी फ़ोन पर रहते हैं।',
              )}
              err={
                noName
                  ? t('Write at least one name, one family on each line.', 'कम से कम एक नाम लिखिए, एक पंक्ति में एक परिवार।')
                  : null
              }
            />
            {marked.length > 0 && (
              <ul className="rows">
                {marked.slice(0, 60).map((r, i) => (
                  <li key={i} className={cx(r.why && !again && 'out')}>
                    <b>{r.name}</b>
                    <span>
                      {[
                        r.why === 'had'
                          ? t('on your list already', 'पहले से सूची में है')
                          : r.why === 'twice' && t('written twice', 'दो बार लिखा है'),
                        r.long && t('shortened to 60 letters', '60 अक्षरों तक छोटा किया'),
                        r.phone && t('number', 'नंबर'),
                        r.seats && ppl(r.seats),
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {repeats > 0 && (
              <div className="rows-say">
                <p className="hint" role="status">
                  {again
                    ? t(
                        `${repeats === 1 ? '1 repeated name is' : `${repeats} repeated names are`} added too.`,
                        `दोहराए गए ${repeats} नाम भी जुड़ेंगे।`,
                      )
                    : t(
                        `${repeats === 1 ? '1 repeated name is' : `${repeats} repeated names are`} left out.`,
                        `दोहराए गए ${repeats} नाम छोड़ दिए गए हैं।`,
                      )}
                </p>
                <Tick
                  on={again}
                  set={(x) => {
                    setErr('')
                    setAgain(x)
                  }}
                >
                  {t('Add the repeated names too', 'दोहराए गए नाम भी जोड़िए')}
                </Tick>
              </div>
            )}
          </>
        )}
        <FamFields
          o={o}
          set={(p) => {
            setErr('')
            setO((x) => ({ ...x, ...p }))
          }}
          v={v}
          one={!list}
          bad={!list && noName ? err : null}
        />
        {err && !noName && (
          <p className="say-bad" role="alert">
            {err}
          </p>
        )}
        <button type="submit" hidden />
      </form>
    </Sheet>
  )
}
function OneFam({ f, v, it, api, close }: { f: Family; v: View; it: Item; api: Api; close: () => void }) {
  const [o, setO] = useState<FamDraft>({
      name: f.name,
      phone: it.phones[f.id] ?? '',
      whole: f.whole,
      seats: f.seats,
      fns: f.fns,
      lang: f.lang,
    }),
    [sure, setSure] = useState(false),
    k: Run = LISTS.tell(v)(f) ? 'tell' : f.sent && !f.reply ? 'wait' : 'send'
  const save = async () => {
    if (!o.fns.length) return toast(t('Tick at least one function.', 'कम से कम एक कार्यक्रम चुनिए।'))
    const { phone, ...p } = o,
      phones = { ...it.phones }
    if (phone.trim()) phones[f.id] = phone.trim()
    else delete phones[f.id]
    put(it.id, { phones })
    try {
      await api('POST', 'event/family/' + f.id, p)
      toast(t('Saved', 'रख लिया'))
      close()
    } catch {
      /* said already */
    }
  }
  return (
    <Sheet
      title={f.name}
      close={close}
      foot={
        <>
          <Btn kind="plain" onClick={() => setSure(true)}>
            <Trash2 size={18} />
            {t('Remove', 'हटाइए')}
          </Btn>
          <Btn onClick={save}>{t('Save', 'रख लीजिए')}</Btn>
        </>
      }
    >
      {f.reply && (
        <div className="said-box">
          <p className="lab">{t('Their reply', 'उनका जवाब')}</p>
          <ul>
            {v.data.fns
              .filter((x) => f.reply!.n[x.id] !== undefined)
              .map((x) => (
                <li key={x.id}>
                  <span>{fnName(x, LANG)}</span>
                  <b>{f.reply!.n[x.id] || t('no', 'नहीं')}</b>
                </li>
              ))}
          </ul>
          {(f.reply.jain > 0 || f.reply.meat > 0) && (
            <p>
              {f.reply.jain > 0 && `${t('Jain', 'जैन')} ${f.reply.jain}`}{' '}
              {f.reply.meat > 0 && `${t('Non-veg', 'मांसाहारी')} ${f.reply.meat}`}
            </p>
          )}
          {f.reply.note && <blockquote>{f.reply.note}</blockquote>}
        </div>
      )}
      <div className="rowp">
        {!f.walkin && (
          <a
            className="btn b-wa"
            target="_blank"
            rel="noreferrer noopener"
            href={wa(o.phone, message(v, f, k))}
            onClick={() =>
              setTimeout(
                () =>
                  api('POST', 'event/family/' + f.id, {
                    mark: { send: 'sent', wait: 'nudged', tell: 'told' }[k],
                  }).catch(() => {}),
                60,
              )
            }
          >
            <WaIcon />
            {
              { send: t('Send', 'भेजिए'), wait: t('Remind', 'याद दिलाइए'), tell: t('Tell what changed', 'बदलाव बताइए') }[
                k
              ]
            }
          </a>
        )}
        <Btn kind="line" onClick={() => copy(linkOf(v, f))}>
          <Copy size={18} />
          {t('Copy link', 'लिंक कॉपी')}
        </Btn>
        <a className="btn b-line" href={`/i/${f.token}`} target="_blank" rel="noreferrer">
          {t('See theirs', 'उनका देखिए')}
        </a>
      </div>
      <FamFields o={o} set={(p) => setO((x) => ({ ...x, ...p }))} v={v} one />
      {f.sent && !f.walkin && (
        <Btn
          kind="plain"
          size="small"
          onClick={() =>
            api('POST', 'event/family/' + f.id, { mark: 'sent', undo: true })
              .then(close)
              .catch(() => {})
          }
        >
          {t('It was not sent after all', 'असल में भेजा नहीं था')}
        </Btn>
      )}
      {sure && (
        <Sure
          title={t(`Remove ${f.name}?`, `${f.name} को हटाएँ?`)}
          text={t('Their link stops working and their reply is deleted.', 'उनका लिंक बंद हो जाएगा और जवाब मिट जाएगा।')}
          yes={t('Remove', 'हटाइए')}
          close={() => setSure(false)}
          run={async () => {
            await api('POST', 'event/family/' + f.id, { remove: true })
            close()
          }}
        />
      )}
    </Sheet>
  )
}
/** One family after another: look, tap, WhatsApp opens with everything written, come back, next. */
function SendRun({ v, it, api, run, close }: { v: View; it: Item; api: Api; run: Run; close: () => void }) {
  const [queue] = useState(() => v.families.filter(LISTS[run](v)).map((f) => f.id)),
    [i, setI] = useState(0),
    [sent, setSent] = useState<string[]>([]),
    [typing, setTyping] = useState(''),
    f = v.families.find((x) => x.id === queue[i]),
    phone = f ? (it.phones[f.id] ?? '') : ''
  const head = {
      send: t('Sending', 'भेज रहे हैं'),
      wait: t('Reminding', 'याद दिला रहे हैं'),
      tell: t('Telling what changed', 'बदलाव बता रहे हैं'),
    }[run],
    mark = { send: 'sent', wait: 'nudged', tell: 'told' }[run]
  return (
    <Sheet title={head} close={close}>
      <div className="run">
        <div className="run-bar" role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={i}>
          <i style={{ width: `${(i / queue.length) * 100}%` }} />
        </div>
        {f ? (
          <div className="run-one" key={f.id}>
            <p className="run-n">{t(`${i + 1} of ${queue.length}`, `${queue.length} में से ${i + 1}`)}</p>
            <h3>
              {f.name}
              {f.whole && <small>{t(' and family', ' सपरिवार')}</small>}
            </h3>
            <Dots v={v} fns={f.fns} />
            <div className="bubble">{message(v, f, run)}</div>
            {(!phone || typing === f.id) && (
              <Field
                label={t('Their WhatsApp number', 'उनका WhatsApp नंबर')}
                opt
                type="tel"
                inputMode="tel"
                value={phone}
                set={(x) => {
                  setTyping(f.id)
                  put(it.id, { phones: { ...it.phones, [f.id]: x } })
                }}
                note={t('Without it, WhatsApp asks you whom to send it to.', 'इसके बिना WhatsApp पूछेगा कि किसे भेजना है।')}
              />
            )}
            <a
              className="btn b-wa big"
              target="_blank"
              rel="noreferrer noopener"
              href={wa(phone, message(v, f, run))}
              onClick={() => {
                const id = f.id
                buzz()
                setTimeout(() => {
                  api('POST', 'event/family/' + id, { mark }).catch(() => {})
                  setSent((s) => (s.includes(id) ? s : [...s, id]))
                  setI(i + 1)
                }, 350)
              }}
            >
              <WaIcon size={24} />
              {t('Open WhatsApp', 'WhatsApp खोलिए')}
            </a>
            <Btn kind="plain" onClick={() => setI(i + 1)}>
              {t('Skip for now', 'अभी छोड़िए')}
            </Btn>
          </div>
        ) : (
          <div className="run-end">
            <Confetti />
            <h3>{sent.length ? t('All done!', 'सब हो गया!') : t('That was the list', 'सूची पूरी हुई')}</h3>
            <p>{t(`${fams(sent.length)} in this round.`, `इस बार ${fams(sent.length)}।`)}</p>
            <Btn onClick={close}>{t('Back to the guests', 'मेहमानों पर वापस')}</Btn>
          </div>
        )}
        {sent.length > 0 && f && (
          <Btn
            kind="plain"
            size="small"
            onClick={() => {
              const id = sent.at(-1)!
              api('POST', 'event/family/' + id, { mark, undo: true }).catch(() => {})
              setSent((s) => s.slice(0, -1))
              setI(queue.indexOf(id))
            }}
          >
            {t(
              `Go back to ${v.families.find((x) => x.id === sent.at(-1))?.name ?? ''}`,
              `${v.families.find((x) => x.id === sent.at(-1))?.name ?? ''} पर वापस`,
            )}
          </Btn>
        )}
      </div>
    </Sheet>
  )
}

/** ---- head count */
function Counting({ v, it, api }: P) {
  const c = count(v.data, v.families),
    asks = v.families.filter((f) => f.reply?.asks),
    notes = v.families.filter((f) => f.reply?.note),
    any = v.families.some((f) => f.reply)
  return (
    <div className="counts">
      {asks.map((f) => (
        <section key={f.id} className="ask">
          <p>
            <b>{f.name}</b>{' '}
            {t(
              `would like to bring ${f.reply!.asks} more than the ${f.seats} you set aside.`,
              `आपकी रखी ${f.seats} जगहों से ${f.reply!.asks} ज़्यादा लाना चाहते हैं।`,
            )}
          </p>
          {f.reply!.note && <blockquote>{f.reply!.note}</blockquote>}
          <div className="rowp">
            <Btn onClick={() => api('POST', 'event/family/' + f.id, { extra: true }).catch(() => {})}>
              {t('Yes, bring them', 'हाँ, ज़रूर लाइए')}
            </Btn>
            <Btn kind="line" onClick={() => api('POST', 'event/family/' + f.id, { extra: false }).catch(() => {})}>
              {t('Sorry, no room', 'माफ़ कीजिए, जगह नहीं')}
            </Btn>
          </div>
        </section>
      ))}
      {!any && (
        <p className="lead">
          {t(
            'As soon as somebody replies, the plates start counting themselves.',
            'जैसे ही कोई जवाब देगा, थालियाँ अपने आप गिनने लगेंगी।',
          )}
        </p>
      )}
      <div className="cgrid">
        {v.data.fns.map((f, i) => {
          const x = c[i],
            all = x.yes + x.waitSeats + x.waitOpen * 2 || 1
          return (
            <Rise key={f.id} as="section" className={cx('cnt', f.off && 'off')}>
              <div style={{ '--h': COLOR[f.kind] ?? '#c9b8ff' } as React.CSSProperties}>
                <h2>{fnName(f, LANG)}</h2>
                <p className="when">
                  {f.off
                    ? t('Called off', 'रद्द')
                    : `${shortDay(f.date, LANG)}${f.time ? ', ' + time(f.time, LANG) : ''}`}
                </p>
                {!f.off && (
                  <>
                    <p className="huge">
                      <b>{x.yes}</b>
                      <span>
                        {t('coming', 'आएँगे')}
                        <br />
                        {fams(x.families)}
                      </span>
                    </p>
                    <div className="cbar" aria-hidden="true">
                      <i style={{ width: `${(x.yes / all) * 100}%` }} />
                    </div>
                    <dl>
                      <div>
                        <dt>{t('Vegetarian', 'शाकाहारी')}</dt>
                        <dd>{x.veg}</dd>
                      </div>
                      <div>
                        <dt>{t('Jain', 'जैन')}</dt>
                        <dd>{x.jain}</dd>
                      </div>
                      {v.data.meat && (
                        <div>
                          <dt>{t('Non-veg', 'मांसाहारी')}</dt>
                          <dd>{x.meat}</dd>
                        </div>
                      )}
                    </dl>
                    <p className="hint">
                      {x.wait > 0 &&
                        t(
                          `${fams(x.wait)} still to reply${x.waitSeats ? `, about ${ppl(x.waitSeats)}` : ''}.`,
                          `${famsO(x.wait)} का जवाब बाकी${x.waitSeats ? `, क़रीब ${ppl(x.waitSeats)}` : ''}।`,
                        )}{' '}
                      {x.no > 0 && t(`${fams(x.no)} cannot come.`, `${fams(x.no)} नहीं आ पाएँगे।`)}
                    </p>
                  </>
                )}
              </div>
            </Rise>
          )
        })}
      </div>
      <div className="rowp noprint">
        <a className="btn b-wa" target="_blank" rel="noreferrer noopener" href={wa('', caterer(v))}>
          <WaIcon />
          {t('Send to the caterer', 'केटरर को भेजिए')}
        </a>
        <Btn kind="line" onClick={() => print()}>
          <Printer size={19} />
          {t('Print', 'छापिए')}
        </Btn>
        <Btn kind="line" onClick={() => download('invitely.csv', csv(v, it.phones), 'text/csv')}>
          <Download size={19} />
          {t('List for Excel', 'Excel के लिए सूची')}
        </Btn>
      </div>
      {notes.length > 0 && (
        <section className="notes">
          <h2>
            <MessageSquareQuote size={24} />
            {t('What they wrote', 'उन्होंने क्या लिखा')}
          </h2>
          {notes.map((f) => (
            <blockquote key={f.id}>
              {f.reply!.note}
              <cite>{f.name}</cite>
            </blockquote>
          ))}
        </section>
      )}
    </div>
  )
}

/** ---- the invitation: the same parts it was made with, and a question about corrections when it has already gone out */
const KEYS = ['date', 'time', 'place', 'addr'] as const,
  asDraft = (d: EventData): Draft => ({ ...d, age: d.age ?? '' })
const PARTS: [string, string, string][] = [
  ['fns', 'Functions', 'कार्यक्रम'],
  ['world', 'World', 'दुनिया'],
  ['names', 'Names', 'नाम'],
  ['words', 'Words', 'शब्द'],
  ['photos', 'Photos', 'तस्वीरें'],
  ['story', 'Story', 'कहानी'],
]
function Change({ v, it, api }: P) {
  const [d, setD] = useState<Draft>(() => {
      const w = waiting.get(it.id)
      return w?.rev === v.rev ? w.d : asDraft(v.data)
    }),
    [part, setPart] = useState('fns'),
    [bad, setBad] = useState<Bad>(null),
    [ask, setAsk] = useState<{
      data: EventData
      moved: { id: string; keys: (typeof KEYS)[number][]; off: boolean }[]
    } | null>(null),
    [busy, setBusy] = useState(0),
    [look, setLook] = useState(false),
    [photos, setPhotos] = useState(v.photos ?? []),
    [mine, setMine] = useState<Draft | null>(null),
    rev = useRef(v.rev),
    go = useNavigate()
  const same = JSON.stringify(cleanEvent(d, Date.now(), v.data).data ?? d) === JSON.stringify(v.data),
    out = v.families.some((f) => f.sent),
    set = (p: Partial<Draft>) => {
      setBad(null)
      setD((o) => ({ ...o, ...p }))
    }
  useEffect(() => {
    if (v.rev !== rev.current) {
      rev.current = v.rev
      setD(asDraft(v.data))
    }
    setPhotos(v.photos ?? [])
  }, [v])
  useEffect(() => {
    if (same) waiting.delete(it.id)
    else waiting.set(it.id, { rev: v.rev, d })
  }, [same, d, v.rev])
  useEffect(() => {
    const stop = (e: BeforeUnloadEvent) => {
      if (!same) e.preventDefault()
    }
    addEventListener('beforeunload', stop)
    return () => removeEventListener('beforeunload', stop)
  }, [same])
  // another device saved first: the newest version comes in, and what was written here is kept beside it instead of being lost
  const save = async (data: EventData, slip: string[]) => {
    try {
      await api('PUT', 'event', { data, rev: v.rev, slip }, true)
      toast(t('Saved', 'रख लिया'))
      setAsk(null)
      setMine(null)
      if (slip.length) go(`/e?x=${it.id}&t=guests`)
    } catch (e) {
      setAsk(null)
      if (e instanceof Trouble && e.code === 'older') setMine(d)
      else if (e instanceof Trouble) setBad({ wrong: e.code, fn: e.fn })
    }
  }
  const check = () => {
    const w = cleanEvent({ ...d, age: d.age === '' ? undefined : d.age }, Date.now(), v.data, (id) =>
      WORLDS.some((m) => m.id === id),
    )
    if (w.wrong) {
      setPart({ design: 'world', a: 'names', b: 'names', age: 'names', replyBy: 'words' }[w.wrong] ?? 'fns')
      setBad(w as Bad)
      return
    }
    const data = w.data!
    const moved = out
      ? data.fns.flatMap((f) => {
          const o = v.data.fns.find((x) => x.id === f.id)
          if (!o) return []
          const keys = KEYS.filter((k) => o[k] !== f[k])
          return keys.length || o.off !== f.off ? [{ id: f.id, keys, off: o.off !== f.off }] : []
        })
      : []
    if (moved.length) setAsk({ data, moved })
    else save(data, [])
  }
  const key = it.key,
    addPhotos = async (files: File[]) => {
      setBusy(files.length)
      for (const f of files) {
        try {
          const b = await shrink(f),
            r = await call<{ id: string; url: string }>('POST', 'event/photo', { key, body: b })
          setPhotos((l) => [...l, r])
        } catch (e) {
          toast(e instanceof Trouble ? say(e) : wrong('picture'))
          if (e instanceof Trouble && ['full', 'today', 'photos'].includes(e.code)) {
            setBusy(0)
            return
          }
        }
        setBusy((n) => n - 1)
      }
    }
  const order = (l: { id: string; url: string }[]) => {
      setPhotos(l)
      api('PUT', 'event/photos', { order: l.map((p) => p.id) }).catch(() => {})
    },
    urls = photos.map((p) => p.url),
    live = <Live design={d.design} invite={preview(d, urls)} meat={d.meat} />
  return (
    <div className="change">
      <div className="desk">
        <div className="chips scroll parts" role="tablist">
          {PARTS.map(([k, en, hi]) => (
            <button
              type="button"
              role="tab"
              key={k}
              aria-selected={part === k}
              className="chip"
              onClick={() => setPart(k)}
            >
              {t(en, hi)}
            </button>
          ))}
        </div>
        {part === 'fns' && (
          <Functions
            d={d}
            set={set}
            bad={bad}
            main={
              d.fns.find((f) => ['wedding', 'pheras', 'muhurtham', 'nikah', 'anandkaraj', 'ceremony'].includes(f.kind))
                ?.date ??
              d.fns[0]?.date ??
              ''
            }
            sent={out}
          />
        )}
        {part === 'world' && <WorldPick d={d} set={set} bad={bad} />}
        {part === 'names' && <Names d={d} set={set} bad={bad} />}
        {part === 'words' && <Words d={d} set={set} bad={bad} />}
        {part === 'story' && <Story d={d} set={set} />}
        {part === 'photos' && (
          <Photos
            urls={urls}
            busy={busy}
            add={addPhotos}
            move={(a, b) => {
              const l = [...photos]
              l.splice(b, 0, ...l.splice(a, 1))
              order(l)
            }}
            drop={(i) => order(photos.filter((_, k) => k !== i))}
            note={t(
              'Photos are saved at once. Only people with a link can see them.',
              'तस्वीरें तुरंत रख ली जाती हैं। इन्हें वही देख सकता है जिसके पास लिंक है।',
            )}
          />
        )}
        {mine && (
          <div className="clash" role="alert">
            <p>
              <b>
                {t(
                  'This was changed on another device while you were writing.',
                  'आप लिख रहे थे, तभी यह किसी और फ़ोन या लैपटॉप से बदल गया।',
                )}
              </b>{' '}
              {t(
                'You are looking at the newest version now. What you wrote is kept: put it back to read it, copy from it, or save it in place of the other one.',
                'अभी नया वाला दिख रहा है। आपका लिखा हुआ रखा है: उसे वापस लाकर पढ़िए, उसमें से कॉपी कीजिए, या दूसरे की जगह उसी को रख लीजिए।',
              )}
            </p>
            <div className="rowp">
              <Btn
                kind="line"
                size="small"
                onClick={() => {
                  setD(mine)
                  setMine(null)
                  setBad(null)
                }}
              >
                {t('Put my version back', 'मेरा वाला वापस लाइए')}
              </Btn>
              <Btn kind="plain" size="small" onClick={() => setMine(null)}>
                {t('Leave it', 'रहने दीजिए')}
              </Btn>
            </div>
          </div>
        )}
        <div className="bar">
          <Btn kind="line" className="eye" onClick={() => setLook(true)}>
            {t('See it', 'देखिए')}
          </Btn>
          {!same && (
            <Btn
              kind="plain"
              onClick={() => {
                setD(asDraft(v.data))
                setBad(null)
              }}
            >
              {t('Undo', 'पहले जैसा')}
            </Btn>
          )}
          <Btn disabled={same} onClick={check}>
            {same ? t('Saved', 'रख लिया') : t('Save changes', 'बदलाव रखिए')}
          </Btn>
        </div>
      </div>
      <aside className="phone">
        <div className="phone-in">{live}</div>
        <p>{worldName(world(d.design) ?? WORLDS[0])}</p>
      </aside>
      {look && (
        <Sheet title={t('So far', 'अब तक')} close={() => setLook(false)} wide>
          <div className="look">{live}</div>
        </Sheet>
      )}
      {ask && <AskSlip v={v} ask={ask} close={() => setAsk(null)} save={save} />}
    </div>
  )
}
function AskSlip({
  v,
  ask,
  close,
  save,
}: {
  v: View
  ask: { data: EventData; moved: { id: string; keys: (typeof KEYS)[number][]; off: boolean }[] }
  close: () => void
  save: (d: EventData, slip: string[]) => void
}) {
  const [want, setWant] = useState(ask.moved.map((m) => m.id)),
    val = (k: string, x: string) =>
      (k === 'date' ? shortDay(x, LANG) : k === 'time' ? time(x, LANG) : x) || t('nothing', 'कुछ नहीं'),
    n = v.families.filter((f) => f.sent && f.fns.some((x) => want.includes(x))).length
  return (
    <Sheet
      title={t('Tell the guests?', 'मेहमानों को बताएँ?')}
      close={close}
      foot={
        <>
          <Btn kind="line" onClick={() => save(ask.data, [])}>
            {t('Change it quietly', 'चुपचाप बदलिए')}
          </Btn>
          <Btn onClick={() => save(ask.data, want)} disabled={!want.length}>
            {t(`Show it to ${fams(n)}`, `${famsO(n)} को दिखाइए`)}
          </Btn>
        </>
      }
    >
      <p>
        {t(
          'Some invitations are already out. Ticked changes are marked in them, old and new, and only families invited to that function see it. After this, you can tell them on WhatsApp.',
          'कुछ न्योते जा चुके हैं। जिन पर निशान है, वे बदलाव न्योते में पुराना और नया दोनों दिखाएँगे, और सिर्फ़ उन्हें जिनका उसमें बुलावा है। इसके बाद WhatsApp पर भी बता सकते हैं।',
        )}
      </p>
      {ask.moved.map((m) => {
        const f = ask.data.fns.find((x) => x.id === m.id)!,
          o = v.data.fns.find((x) => x.id === m.id)!
        return (
          <Tick
            key={m.id}
            big
            on={want.includes(m.id)}
            set={(x) => setWant((l) => (x ? [...l, m.id] : l.filter((y) => y !== m.id)))}
          >
            <b>{fnName(f, LANG)}</b>
            {m.off && <em>{f.off ? t('is called off', 'रद्द') : t('is on after all', 'अब होगा')}</em>}
            {m.keys.map((k) => (
              <em key={k}>
                {o[k] && <del>{val(k, o[k])}</del>} {val(k, f[k])}
              </em>
            ))}
          </Tick>
        )
      })}
      <p className="hint">
        {t('For a small spelling mistake, change it quietly.', 'छोटी-सी वर्तनी की भूल हो, तो चुपचाप बदल दीजिए।')}
      </p>
    </Sheet>
  )
}

/** ---- links, pictures, helpers, the key, the end */
function Keep({ v, it, api }: P) {
  const go = useNavigate(),
    [help, setHelp] = useState(''),
    [sure, setSure] = useState<'del' | 'forget' | 'stop' | string>(''),
    [end, setEnd] = useState(v.data.ending || v.ending),
    [qr, setQr] = useState(false),
    [want, setWant] = useState<{ on: boolean; fns: string[] } | null>(null),
    open = want ?? v.open!,
    line = useRef<Promise<unknown>>(Promise.resolve()),
    last = useRef(0),
    file = () => saveFile(v, it)
  const twin = () => {
    const { ending: gone, ...d } = asDraft(v.data)
    void gone
    const id = add({
      d: {
        ...d,
        ending: '',
        fns: d.fns.map((f) => ({ ...f, date: f.date < today(Date.now()) ? '' : f.date, off: false })),
      },
      main: { date: '', time: '', place: '', addr: '', map: '' },
      touched: true,
      step: 2,
      photos: [],
      design: d.design,
    })
    go(`/create?x=${id}&s=1`)
  }
  // taps show at once and are sent one after another, so a slow answer never undoes a later tap
  const change = (o: { on: boolean; fns: string[] }) => {
    const me = ++last.current
    setWant(o)
    const p = line.current.then(() => api('PUT', 'event/open', { on: o.on, fns: o.fns }))
    line.current = p
      .catch(() => {})
      .then(() => {
        if (me === last.current) setWant(null)
      })
    return p
  }
  const toggle = (id: string) => {
    change({ on: open.on, fns: open.fns.includes(id) ? open.fns.filter((x) => x !== id) : [...open.fns, id] }).catch(
      () => {},
    )
  }
  return (
    <div className="keep">
      <section className="card wide">
        <h2>
          <Link2 size={24} />
          {t('One open link for groups', 'ग्रुप के लिए एक खुला लिंक')}
        </h2>
        <p>
          {t(
            'For the building, the office, the college group. Whoever opens it sees only the functions you tick here, and writes their own name when they reply.',
            'सोसाइटी, दफ़्तर या कॉलेज के ग्रुप के लिए। इसे खोलने वाले को सिर्फ़ यहाँ चुने कार्यक्रम दिखते हैं, और जवाब देते समय वह अपना नाम लिखता है।',
          )}
        </p>
        <div className="fpick">
          {v.data.fns
            .filter((f) => !f.off)
            .map((f) => (
              <button
                type="button"
                key={f.id}
                aria-pressed={open.fns.includes(f.id)}
                disabled={open.on && open.fns.length === 1 && open.fns[0] === f.id}
                style={{ '--h': COLOR[f.kind] ?? '#c9b8ff' } as React.CSSProperties}
                onClick={() => {
                  buzz(5)
                  toggle(f.id)
                }}
              >
                <b>{fnName(f, LANG)}</b>
                <span>{shortDay(f.date, LANG).split(',')[1]}</span>
                <Check size={18} strokeWidth={3.2} />
              </button>
            ))}
        </div>
        <div className="line-sw">
          <div>
            <b>{open.on ? t('The link is open', 'लिंक खुला है') : t('The link is closed', 'लिंक बंद है')}</b>
            <span>
              {open.on
                ? t(
                    `${v.families.filter((f) => f.walkin).length} of at most ${v.limits!.open} replies`,
                    `${v.limits!.open} में से ${v.families.filter((f) => f.walkin).length} जवाब`,
                  )
                : open.fns.length
                  ? t('Switch it on to get the link.', 'लिंक पाने के लिए चालू कीजिए।')
                  : t('Tick a function first.', 'पहले एक कार्यक्रम चुनिए।')}
            </span>
          </div>
          <Switch
            on={open.on}
            label={t('Open link', 'खुला लिंक')}
            set={(on) =>
              on
                ? open.fns.length
                  ? change({ on: true, fns: open.fns }).catch(() => {})
                  : toast(t('Tick a function first.', 'पहले एक कार्यक्रम चुनिए।'))
                : setSure('stop')
            }
          />
        </div>
        {v.open!.on && (
          <>
            <p className="linkbox">{openLink(v).replace(/^https?:\/\//, '')}</p>
            <div className="rowp">
              <a className="btn b-wa" target="_blank" rel="noreferrer noopener" href={wa('', openMessage(v))}>
                <WaIcon />
                {t('Send to a group', 'ग्रुप में भेजिए')}
              </a>
              <Btn kind="line" onClick={() => copy(openLink(v))}>
                <Copy size={18} />
                {t('Copy', 'कॉपी')}
              </Btn>
              <Btn kind="line" onClick={() => setQr(!qr)} aria-expanded={qr}>
                <QrCode size={19} />
                {t('QR code', 'QR कोड')}
              </Btn>
            </div>
            {qr && (
              <div className="qr">
                <div>
                  <QRCodeCanvas id="qr" value={openLink(v)} size={720} marginSize={3} level="M" />
                </div>
                <div>
                  <p>{t('Print it on the card, or put it up at the gate.', 'कार्ड पर छापिए, या गेट पर लगाइए।')}</p>
                  <Btn
                    kind="line"
                    onClick={() =>
                      (document.getElementById('qr') as HTMLCanvasElement).toBlob(
                        (b) => b && download('invitely-qr.png', b, 'image/png'),
                      )
                    }
                  >
                    <Download size={18} />
                    {t('Save the QR code', 'QR कोड रखिए')}
                  </Btn>
                </div>
              </div>
            )}
          </>
        )}
      </section>
      {v.stills && <Stills v={v} it={it} />}
      <section className="card">
        <h2>
          <Smartphone size={24} />
          {t('The ending of your links', 'आपके लिंक का नाम')}
        </h2>
        <Field
          label={t('In English letters', 'अंग्रेज़ी अक्षरों में')}
          value={end}
          set={(x) =>
            setEnd(
              x
                .toLowerCase()
                .replace(/[^a-z0-9-]/g, '-')
                .slice(0, 40),
            )
          }
          placeholder="kabir-weds-riya"
          note={`${location.host}/i/${ending(end) || '…'}/…`}
        />
        <Btn
          kind="line"
          disabled={ending(end) === v.ending || (!ending(end) && !v.data.ending)}
          onClick={() =>
            api('PUT', 'event', { data: { ...v.data, ending: end }, rev: v.rev })
              .then(() => toast(t('Saved. Links already sent still work.', 'रख लिया। भेजे हुए लिंक भी चलते रहेंगे।')))
              .catch(() => {})
          }
        >
          {t('Use this ending', 'यही रखिए')}
        </Btn>
      </section>
      <section className="card">
        <h2>
          <HandHeart size={24} />
          {t('Helpers', 'मददगार')}
        </h2>
        <p>
          {t(
            'Bua ji can send for her side. A helper adds families, sends to them and sees their replies. Nothing else, and not your list.',
            'बुआ जी अपनी तरफ़ के न्योते भेज सकती हैं। मददगार परिवार जोड़ता है, भेजता है और उन्हीं के जवाब देखता है। आपकी सूची नहीं।',
          )}
        </p>
        {v.helpers!.map((h) => (
          <div key={h.id} className="helper">
            <b>{h.name}</b>
            <span>{fams(v.families.filter((f) => f.helper === h.id).length)}</span>
            <div className="rowp">
              <a
                className="btn b-wa small"
                target="_blank"
                rel="noreferrer noopener"
                href={wa(
                  '',
                  t(
                    `${h.name}, please help with the invitations for ${title(v.data, LANG)}. Add your families here:`,
                    `${h.name}, ${title(v.data, LANG)} के न्योते भेजने में मदद कीजिए। अपने परिवार यहाँ जोड़िए:`,
                  ) +
                    '\n' +
                    keyLink(h.key),
                )}
              >
                <WaIcon size={18} />
                {t('Send the link', 'लिंक भेजिए')}
              </a>
              <Btn kind="plain" size="small" onClick={() => setSure(h.id)}>
                {t('Take it back', 'वापस लीजिए')}
              </Btn>
            </div>
          </div>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!help.trim()) return toast(wrong('name'))
            api('POST', 'event/helper', { name: help })
              .then(() => setHelp(''))
              .catch(() => {})
          }}
        >
          <Field
            label={t('Name of a helper', 'मददगार का नाम')}
            value={help}
            set={setHelp}
            maxLength={40}
            placeholder={t('Bua ji', 'बुआ जी')}
          />
          <Btn type="submit" kind="line">
            <UserPlus size={18} />
            {t('Add a helper', 'मददगार जोड़िए')}
          </Btn>
        </form>
      </section>
      <section className={cx('card', !it.kept && 'loud')}>
        <h2>
          <KeyRound size={24} />
          {t('Your key', 'आपकी चाबी')}
        </h2>
        <p>
          {t(
            'Whoever holds this link can change everything. Send it to yourself, so a lost phone does not cost you the event. There is no other way back in.',
            'जिसके पास यह लिंक है, वह सब बदल सकता है। इसे ख़ुद को भेज दीजिए, ताकि फ़ोन खो जाए तो भी जश्न न खोए। वापस आने का और कोई रास्ता नहीं है।',
          )}
        </p>
        <div className="rowp">
          <Btn kind="line" onClick={file}>
            <Download size={18} />
            {t('Save a file', 'फ़ाइल रखिए')}
          </Btn>
          <Btn kind="line" onClick={() => download('invitely.csv', csv(v, it.phones), 'text/csv')}>
            <ClipboardList size={18} />
            {t('List for Excel', 'Excel के लिए सूची')}
          </Btn>
        </div>
      </section>
      <section className="card">
        <h2>
          <Trash2 size={24} />
          {t('When it is over', 'जब सब हो जाए')}
        </h2>
        <p>
          {t(
            `Everything deletes itself on ${day(today(v.keepUntil), LANG)}: the invitation, the photos, the families and their replies.`,
            `${day(today(v.keepUntil), LANG)} को सब कुछ अपने आप मिट जाएगा: न्योता, तस्वीरें, परिवार और उनके जवाब।`,
          )}
        </p>
        <div className="rowp">
          <Btn kind="line" onClick={twin}>
            <Copy size={18} />
            {t('Make another from this', 'इसी से एक और बनाइए')}
          </Btn>
          <Btn kind="red" onClick={() => setSure('del')}>
            {t('Delete everything now', 'अभी सब मिटाइए')}
          </Btn>
          <Btn kind="plain" onClick={() => setSure('forget')}>
            {t('Forget on this phone', 'इस फ़ोन से हटाइए')}
          </Btn>
        </div>
      </section>
      {sure === 'del' && (
        <Sure
          title={t('Delete everything?', 'सब कुछ मिटा दें?')}
          text={t(
            'The invitation, all photos, all families and all replies. No link will open any more. This cannot be undone.',
            'न्योता, सारी तस्वीरें, सारे परिवार और सारे जवाब। कोई लिंक नहीं खुलेगा। यह वापस नहीं हो सकता।',
          )}
          yes={t('Yes, delete it all', 'हाँ, सब मिटाइए')}
          close={() => setSure('')}
          more={<NumbersGo v={v} it={it} />}
          run={async () => {
            await api('DELETE', 'event')
            drop(it.id)
            toast(t('Deleted. Nothing is left on the server.', 'मिटा दिया। सर्वर पर कुछ नहीं बचा।'))
            go('/mine')
          }}
        />
      )}
      {sure === 'forget' && (
        <Sure
          title={t('Forget it on this phone?', 'इस फ़ोन से हटाएँ?')}
          text={t(
            'The links keep working. Without your key link or a saved file you will not get back in.',
            'लिंक चलते रहेंगे। चाबी वाले लिंक या रखी हुई फ़ाइल के बिना आप वापस नहीं आ पाएँगे।',
          )}
          yes={t('Forget it', 'हटाइए')}
          close={() => setSure('')}
          more={<NumbersGo v={v} it={it} />}
          run={() => {
            drop(it.id)
            go('/mine')
          }}
        />
      )}
      {sure === 'stop' && (
        <Sure
          title={t('Close the open link?', 'खुला लिंक बंद करें?')}
          text={t(
            'It stops for everybody who has it, for good. The replies you have stay. If you open it again, it will be a new link.',
            'जिसके पास भी है, सबके लिए हमेशा के लिए बंद हो जाएगा। आए हुए जवाब रहेंगे। फिर खोलेंगे तो नया लिंक बनेगा।',
          )}
          yes={t('Close it', 'बंद कीजिए')}
          close={() => setSure('')}
          run={() => change({ on: false, fns: open.fns })}
        />
      )}
      {v.helpers!.some((h) => h.id === sure) && (
        <Sure
          title={t('Take the link back?', 'लिंक वापस लें?')}
          text={t('It stops working. The families they added stay.', 'वह बंद हो जाएगा। उनके जोड़े परिवार रहेंगे।')}
          yes={t('Take it back', 'वापस लीजिए')}
          close={() => setSure('')}
          run={() => api('DELETE', 'event/helper/' + sure)}
        />
      )}
    </div>
  )
}
function Stills({ v, it }: { v: View; it: Item }) {
  const live = v.data.fns.filter((f) => !f.off),
    [fns, setFns] = useState(() =>
      (v.open?.fns.length
        ? v.open.fns
        : [
            (live.find((f) => ['wedding', 'nikah', 'muhurtham', 'anandkaraj', 'ceremony'].includes(f.kind)) ?? live[0])
              ?.id,
          ]
      ).filter(Boolean),
    ),
    [busy, setBusy] = useState(''),
    [got, setGot] = useState<Record<string, string>>({}),
    key = fns.join() + v.rev
  const make = async (as: 'story' | 'pdf') => {
    setBusy(as)
    try {
      const r = await call<{ url: string }>('POST', 'event/still', { key: it.key, json: { as, fns }, wait: 70_000 })
      setGot((g) => ({ ...g, [as + key]: r.url }))
    } catch (e) {
      toast(say(e))
    }
    setBusy('')
  }
  const share = async (url: string) => {
    try {
      const b = await (await fetch(url)).blob(),
        f = new File([b], 'invitely-story.jpg', { type: 'image/jpeg' })
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] })
      else location.href = url + '?save'
    } catch {
      /* closed again */
    }
  }
  const story = got['story' + key],
    pdf = got['pdf' + key]
  return (
    <section className="card stills">
      <h2>
        <ImageIcon size={24} />
        {t('A picture for your story, and a PDF', 'स्टोरी के लिए तस्वीर, और PDF')}
      </h2>
      <p>
        {t('Everybody can see a story, so choose what it says.', 'स्टोरी सबको दिखती है, इसलिए चुनिए कि उसमें क्या लिखा हो।')}
      </p>
      <div className="chips tight">
        {live.map((f) => (
          <button
            type="button"
            key={f.id}
            className="chip"
            aria-pressed={fns.includes(f.id)}
            onClick={() =>
              setFns((l) =>
                l.includes(f.id)
                  ? l.length > 1
                    ? l.filter((x) => x !== f.id)
                    : l
                  : live.map((x) => x.id).filter((x) => x === f.id || l.includes(x)),
              )
            }
          >
            {fnName(f, LANG)}
          </button>
        ))}
      </div>
      {story && (
        <div className="made">
          <img src={story} alt={t('Your story image', 'आपकी स्टोरी तस्वीर')} width={1080} height={1920} />
          <div>
            <Btn onClick={() => share(story)}>
              <Share2 size={18} />
              {t('Share', 'शेयर कीजिए')}
            </Btn>
            <a className="btn b-line" href={story + '?save'} download>
              <Download size={18} />
              {t('Save', 'रखिए')}
            </a>
          </div>
        </div>
      )}
      {pdf && (
        <p>
          <a className="btn b-line" href={pdf + '?save'} download>
            <FileText size={18} />
            {t('Save the PDF', 'PDF रखिए')}
          </a>
        </p>
      )}
      <div className="rowp">
        {!story && (
          <Btn kind="line" disabled={!!busy} onClick={() => make('story')}>
            <ImageIcon size={18} />
            {busy === 'story'
              ? t('Painting it, about 10 seconds', 'बन रही है, क़रीब 10 सेकंड')
              : t('Make the story image', 'स्टोरी तस्वीर बनाइए')}
          </Btn>
        )}
        {!pdf && (
          <Btn kind="line" disabled={!!busy} onClick={() => make('pdf')}>
            <FileText size={18} />
            {busy === 'pdf'
              ? t('Making it, about 10 seconds', 'बन रहा है, क़रीब 10 सेकंड')
              : t('Make the PDF', 'PDF बनाइए')}
          </Btn>
        )}
      </div>
    </section>
  )
}
