import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'
import { Link } from 'react-router-dom'
import { Check, Mails, MessageCircle, Minus, Moon, Plus, Sun, X } from 'lucide-react'
import { NAME } from '../shared/config.mjs'
import { LANG, remember, speak, t } from './i18n'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
export const buzz = (p: number | number[] = 8) => {
  try {
    navigator.vibrate?.(p)
  } catch {
    /* no motor */
  }
}
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Btn({
  kind = 'main',
  size,
  className,
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: 'main' | 'line' | 'soft' | 'plain' | 'red' | 'glow'
  size?: 'big' | 'small'
}) {
  return <button type="button" {...p} className={cx('btn', 'b-' + kind, size, className)} />
}
export function Go({
  to,
  kind = 'main',
  size,
  className,
  children,
}: {
  to: string
  kind?: string
  size?: string
  className?: string
  children: ReactNode
}) {
  return (
    <Link to={to} className={cx('btn', 'b-' + kind, size, className)}>
      {children}
    </Link>
  )
}

/** The mark: a doorway with light in it. */
export const Mark = () => (
  <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
    <defs>
      <linearGradient id="mk" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#ffd93d" />
        <stop offset=".5" stopColor="#ff5c7a" />
        <stop offset="1" stopColor="#b66bff" />
      </linearGradient>
    </defs>
    <path fill="url(#mk)" d="M4 30V15C4 8 9 5.500 16 1c7 4.500 12 7 12 14v15z" />
    <path className="hole" d="M10.500 30V17c0-3.600 2.300-5 5.500-7.300 3.200 2.300 5.500 3.700 5.500 7.300v13z" />
  </svg>
)

export function Switches() {
  // which of the two it is stands on <html> before anything is drawn (the small script in index.html), and the stylesheet shows the right icon
  const flip = () => {
    const v = document.documentElement.dataset.theme !== 'light',
      go = () => {
        if (v) document.documentElement.dataset.theme = 'light'
        else delete document.documentElement.dataset.theme
        document.querySelector('meta[name=theme-color]')?.setAttribute('content', v ? '#fdfcff' : '#070609')
        dispatchEvent(new Event('themechange'))
      }
    remember('theme', v ? 'light' : 'dark')
    if (document.startViewTransition && !calm()) document.startViewTransition(go)
    else go()
  }
  return (
    <div className="switches">
      <button
        type="button"
        className="tog say"
        onClick={() => speak(LANG === 'hi' ? 'en' : 'hi')}
        lang={LANG === 'hi' ? 'en' : 'hi'}
      >
        {LANG === 'hi' ? 'English' : 'हिन्दी'}
      </button>
      <button type="button" className="tog" onClick={flip} aria-label={t('Light or dark', 'दिन या रात वाला रंग')}>
        <Moon size={19} className="if-light" />
        <Sun size={19} className="if-dark" />
      </button>
    </div>
  )
}
export function Nav({ quiet, children }: { quiet?: boolean; children?: ReactNode }) {
  const [down, set] = useState(false)
  useEffect(() => {
    const on = () => set(scrollY > 60)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <header className={cx('nav', quiet && 'quiet', down && 'down')}>
      <Link to="/" className="logo">
        <Mark />
        {NAME}
      </Link>
      {children ?? (
        <nav className="links" aria-label={t('Pages', 'पन्ने')}>
          <Link to="/worlds">{t('Worlds', 'दुनियाएँ')}</Link>
          <Link to="/mine">{t('My invites', 'मेरे न्योते')}</Link>
        </nav>
      )}
      <Switches />
      {!children && (
        <Link
          to="/mine"
          className="tog nav-me"
          aria-label={t('My invites', 'मेरे न्योते')}
          title={t('My invites', 'मेरे न्योते')}
        >
          <Mails size={21} />
        </Link>
      )}
      {!quiet && (
        <Go to="/create" size="small">
          {t('Make yours', 'अपना बनाइए')}
        </Go>
      )}
    </header>
  )
}
export const Foot = () => (
  <footer className="foot">
    <div>
      <Link to="/" className="logo">
        <Mark />
        {NAME}
      </Link>
      <p>{t('Invitations that feel like celebrations.', 'न्योता, जो ख़ुद एक जश्न है।')}</p>
    </div>
    <nav aria-label={t('More pages', 'और पन्ने')}>
      {[
        ['/worlds', 'Worlds', 'दुनियाएँ'],
        ['/create', 'Make an invitation', 'न्योता बनाइए'],
        ['/mine', 'My invites', 'मेरे न्योते'],
        ['/privacy', 'Privacy', 'आपकी जानकारी'],
      ].map(([h, en, hi]) => (
        <Link key={h} to={h}>
          {t(en, hi)}
        </Link>
      ))}
    </nav>
  </footer>
)

/** A line of text with its label. The label stays, so nobody has to remember what was asked. */
export function Field({
  label,
  note,
  err,
  rows,
  value,
  set,
  opt,
  ...p
}: {
  label: string
  note?: ReactNode
  err?: string | null
  rows?: number
  value: string
  set: (v: string) => void
  opt?: boolean
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value'>) {
  const id = useId(),
    max = p.maxLength ?? 0,
    full =
      !note && max >= 30 && p.type !== 'url' && value.length >= max - 6
        ? value.length >= max
          ? t(`${max} letters is the longest this can be.`, `यह ${max} अक्षरों से लंबा नहीं हो सकता।`)
          : `${value.length} / ${max}`
        : null,
    more = {
      id,
      value,
      'aria-invalid': !!err || undefined,
      'aria-describedby': note || err || full ? id + 'n' : undefined,
    }
  note ??= full
  return (
    <div className={cx('field', err && 'bad')}>
      <label htmlFor={id}>
        {label}
        {opt && <i>{t('if you like', 'मन हो तो')}</i>}
      </label>
      {rows ? (
        <textarea
          {...more}
          rows={rows}
          maxLength={p.maxLength}
          placeholder={p.placeholder}
          onChange={(e) => set(e.target.value)}
        />
      ) : (
        <input type="text" autoComplete="off" {...p} {...more} onChange={(e) => set(e.target.value)} />
      )}
      {(err || note) && (
        <p id={id + 'n'} role={err ? 'alert' : undefined}>
          {err || note}
        </p>
      )}
    </div>
  )
}
export function Chips<T extends string>({
  label,
  list,
  value,
  set,
  hide,
}: {
  label: string
  list: [T, ReactNode][]
  value: T
  set: (v: T) => void
  hide?: boolean
}) {
  return (
    <div className="chipset" role="group" aria-label={label}>
      {!hide && <p className="lab">{label}</p>}
      <div className="chips">
        {list.map(([k, n]) => (
          <button
            type="button"
            key={k}
            className="chip"
            aria-pressed={k === value}
            onClick={() => {
              buzz(5)
              set(k)
            }}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}
export function Tick({
  on,
  set,
  children,
  big,
}: {
  on: boolean
  set: (v: boolean) => void
  children: ReactNode
  big?: boolean
}) {
  return (
    <label className={cx('tick', big && 'big')}>
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => {
          buzz(5)
          set(e.target.checked)
        }}
      />
      <i aria-hidden="true">
        <Check size={16} strokeWidth={3.5} />
      </i>
      <span>{children}</span>
    </label>
  )
}
export function Switch({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="switch"
      onClick={() => {
        buzz()
        set(!on)
      }}
    >
      <i />
    </button>
  )
}
export function Step({
  value,
  set,
  min = 0,
  max = 40,
  show,
  label,
}: {
  value: number
  set: (v: number) => void
  min?: number
  max?: number
  show?: (v: number) => string
  label: string
}) {
  return (
    <div className="step" role="group" aria-label={label}>
      <button
        type="button"
        aria-label={t('one less', 'एक कम')}
        disabled={value <= min}
        onClick={() => {
          buzz(5)
          set(value - 1)
        }}
      >
        <Minus size={20} />
      </button>
      <output aria-live="polite">{show ? show(value) : value}</output>
      <button
        type="button"
        aria-label={t('one more', 'एक और')}
        disabled={value >= max}
        onClick={() => {
          buzz(5)
          set(value + 1)
        }}
      >
        <Plus size={20} />
      </button>
    </div>
  )
}

/** A sheet from below on a phone, a window in the middle on a desk. Esc, the cross and a tap beside it close it. */
export function Sheet({
  title,
  close,
  children,
  wide,
  foot,
}: {
  title: string
  close: () => void
  children: ReactNode
  wide?: boolean
  foot?: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId()
  useLayoutEffect(() => {
    const d = ref.current!,
      back = document.activeElement as HTMLElement | null
    d.showModal()
    document.documentElement.classList.add('held')
    return () => {
      d.close()
      if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('held')
      back?.focus?.({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={cx('sheet', wide && 'wide')}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onPointerDown={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="sheet-in">
        <header>
          <h2 id={id}>{title}</h2>
          <button type="button" className="tog" onClick={close} aria-label={t('Close', 'बंद कीजिए')}>
            <X size={20} />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
        {foot && <footer>{foot}</footer>}
      </div>
    </dialog>
  )
}
/** `more`: what else belongs under the question, such as a way to keep something before it goes. */
export function Sure({
  title,
  text,
  yes,
  run,
  close,
  more,
}: {
  title: string
  text: string
  yes: string
  run: () => Promise<unknown> | unknown
  close: () => void
  more?: ReactNode
}) {
  const [busy, set] = useState(false)
  return (
    <Sheet
      title={title}
      close={close}
      foot={
        <>
          <Btn kind="line" onClick={close}>
            {t('No, keep it', 'नहीं, रहने दीजिए')}
          </Btn>
          <Btn
            kind="red"
            disabled={busy}
            onClick={async () => {
              set(true)
              try {
                await run()
              } finally {
                close()
              }
            }}
          >
            {yes}
          </Btn>
        </>
      }
    >
      <p>{text}</p>
      {more}
    </Sheet>
  )
}

let tell: (s: string, stay?: boolean) => void = () => {}
/** `stay`: it is there until it is closed, for what must not be missed. */
export const toast = (s: string, stay = false) => tell(s, stay)
export function Toast() {
  const [s, set] = useState(''),
    [stay, setStay] = useState(false),
    tm = useRef(0)
  useEffect(() => {
    tell = (x, keep = false) => {
      set('')
      requestAnimationFrame(() => {
        setStay(keep)
        set(x)
      })
      clearTimeout(tm.current)
      if (!keep) tm.current = window.setTimeout(() => set(''), 2600 + x.length * 45)
    }
  }, [])
  return (
    <div
      className={cx('toast', stay && 'stay')}
      role="status"
      aria-live="polite"
      popover="manual"
      ref={(e) => {
        if (!e) return
        try {
          if (s) e.showPopover()
          else e.hidePopover()
        } catch {
          /* already so */
        }
      }}
    >
      <span>{s}</span>
      {stay && s && (
        <button type="button" onClick={() => set('')} aria-label={t('Close', 'बंद कीजिए')}>
          <X size={20} />
        </button>
      )}
    </div>
  )
}
export async function copy(s: string) {
  try {
    await navigator.clipboard.writeText(s)
  } catch {
    const e = document.createElement('textarea')
    e.value = s
    document.body.append(e)
    e.select()
    document.execCommand('copy')
    e.remove()
  }
  buzz()
  toast(t('Copied', 'कॉपी हो गया'))
}

/** Comes in once when it is reached. */
export function Rise({
  children,
  className,
  delay = 0,
  as: E = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: number
  as?: 'div' | 'section' | 'li'
}) {
  const ref = useRef<HTMLElement>(null),
    [on, set] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting || e[0].boundingClientRect.top < 0) {
          set(true)
          o.disconnect()
        }
      },
      { rootMargin: '0px 0px -7% 0px' },
    )
    o.observe(ref.current!)
    return () => o.disconnect()
  }, [])
  return (
    <E ref={ref as never} className={cx('rise', on && 'on', className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </E>
  )
}
export function useTitle(s: string) {
  useEffect(() => {
    document.title = `${s} | ${NAME}`
  }, [s])
}
export const WaIcon = ({ size = 20 }: { size?: number }) => <MessageCircle size={size} aria-hidden="true" />
