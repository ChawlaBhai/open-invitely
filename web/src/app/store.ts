/** What this browser remembers: drafts as they are typed, the secret key of each invitation made here, guests' phone numbers (which exist nowhere else), and photos that are not sent yet. */
import { useSyncExternalStore } from 'react'
import { PHOTO } from '../shared/config.mjs'
import type { EventData } from '../shared/fields.mjs'
import type { Kind } from '../templates/kit'
export type Draft = Omit<EventData, 'age' | 'kind'> & { kind: Kind; age?: number | string }
export interface Item {
  id: string
  key: string
  made: boolean
  role: 'host' | 'helper'
  title: string
  at: number
  d?: Draft
  set?: string
  main?: { date: string; time: string; place: string; addr: string; map: string }
  step?: number
  touched?: boolean
  photos?: string[]
  phones: Record<string, string>
  kept?: boolean
  filed?: string
  design?: string
}
const NAME = 'invitely3',
  subs = new Set<() => void>()
let mem: Record<string, Item> | null = null,
  full = false
const read = () => {
  if (mem) return mem
  try {
    mem = JSON.parse(localStorage.getItem(NAME) ?? '{}')
  } catch {
    mem = null
  }
  if (!mem || typeof mem !== 'object') mem = {}
  return mem
}
const write = () => {
  try {
    localStorage.setItem(NAME, JSON.stringify(mem))
    full = false
  } catch {
    full = true
  }
  subs.forEach((f) => f())
}
export const noRoom = () => full
addEventListener('storage', (e) => {
  if (e.key === NAME) {
    mem = null
    subs.forEach((f) => f())
  }
})
export const items = () => read(),
  get = (id: string | null | undefined): Item | undefined => (id ? read()[id] : undefined)
export function put(id: string, change: Partial<Item>) {
  const all = read(),
    had = all[id]
  if (!had) return
  mem = { ...all, [id]: { ...had, at: Date.now(), ...change } }
  write()
}
export const newId = (n = 6) => {
  const a = 'abcdefghijkmnpqrstuvwxyz23456789'
  return [...crypto.getRandomValues(new Uint8Array(n))].map((x) => a[x % 32]).join('')
}
export const newKey = () =>
  btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
export function add(o: Partial<Item>) {
  const id = newId(8)
  mem = {
    ...read(),
    [id]: { id, key: newKey(), made: false, role: 'host', title: '', at: Date.now(), phones: {}, ...o },
  }
  write()
  return id
}
export function drop(id: string) {
  const { [id]: gone, ...rest } = read()
  mem = rest
  write()
  gone?.photos?.forEach((p) => blobs.del(p))
}
export const byKey = (key: string) => Object.values(read()).find((x) => x.key === key)
const listen = (f: () => void) => {
  subs.add(f)
  return () => subs.delete(f)
}
export const useItems = () => useSyncExternalStore(listen, read)
export const useItem = (x?: string | null) => {
  useItems()
  return get(x)
}

/** Guests' numbers exist on this phone and in the file the host saves, nowhere else: the server has no place for them. `filed` is a mark of the numbers as they were when the file was last saved (or brought in); it says nothing about them. */
export const numbers = (it: Item) => Object.values(it.phones).filter((p) => p.trim()).length
export const markOf = (phones: Record<string, string>) => {
  let h = 7
  for (const c of Object.entries(phones)
    .filter(([, p]) => p.trim())
    .map(([k, p]) => k + ':' + p.trim())
    .sort()
    .join('|'))
    h = (h * 31 + c.charCodeAt(0)) | 0
  return String(h)
}
/** There are numbers here that are in no saved file: added or changed since the last one, or never saved at all. */
export const unfiled = (it: Item) => numbers(it) > 0 && it.filed !== markOf(it.phones)
export const roomOf = (it: Item) => '/e?x=' + it.id
/** What was typed into an invitation and not saved yet waits here while the host looks into another room and comes back. */
export const waiting = new Map<string, { rev: number; d: Draft }>()

let db: Promise<IDBDatabase> | null = null
const box = (mode: IDBTransactionMode) =>
  (db ??= new Promise((ok, no) => {
    const r = indexedDB.open('invitely3', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('photos')
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  })).then((d) => d.transaction('photos', mode).objectStore('photos'))
const done = <T>(r: IDBRequest<T>) =>
  new Promise<T>((ok, no) => {
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  })
/** Kept as plain bytes: Safari refuses a Blob here in a private window, and the photo would never appear. */
export const blobs = {
  get: async (k: string): Promise<Blob | null> => {
    try {
      const x = await done((await box('readonly')).get(k))
      return !x ? null : x instanceof Blob ? x : new Blob([x], { type: 'image/jpeg' })
    } catch {
      return null
    }
  },
  put: async (k: string, b: Blob) => {
    const x = await b.arrayBuffer()
    await done((await box('readwrite')).put(x, k))
  },
  del: async (k: string) => {
    try {
      await done((await box('readwrite')).delete(k))
    } catch {
      /* nothing there */
    }
  },
}

/** A photo from the gallery, made small enough on the phone: at most 1400 px and 220 KB. Drawing it again also leaves out where and when it was taken. */
export async function shrink(file: Blob): Promise<Blob> {
  const img = await createImageBitmap(file)
  let k = Math.min(1, PHOTO.side / Math.max(img.width, img.height))
  for (let round = 0; round < 5; round++, k *= 0.8) {
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(img.width * k))
    c.height = Math.max(1, Math.round(img.height * k))
    const x = c.getContext('2d')!
    x.fillStyle = '#fff'
    x.fillRect(0, 0, c.width, c.height)
    x.imageSmoothingQuality = 'high'
    x.drawImage(img, 0, 0, c.width, c.height)
    for (const q of [0.84, 0.74, 0.64]) {
      const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', q))
      if (b && b.size <= PHOTO.client) {
        img.close()
        return b
      }
    }
  }
  throw new Error('picture')
}
