import { lazy, type ComponentType } from 'react'
import type { WorldMeta, WorldProps } from './kit'
/** Every folder here with a meta.ts and an index.tsx is a world. Nothing has to be registered by hand. A name that starts with _ is not one. */
const metas = import.meta.glob<{ default: WorldMeta }>(['./*/meta.ts', '!./_*/meta.ts'], { eager: true }),
  parts = import.meta.glob<{ default: ComponentType<WorldProps> }>(['./*/index.tsx', '!./_*/index.tsx'])
export const WORLDS: WorldMeta[] = Object.values(metas)
  .map((m) => m.default)
  .sort((a, b) => (a.order ?? 50) - (b.order ?? 50) || a.name.localeCompare(b.name))
export const load = (id: string) => parts[`./${id}/index.tsx`]?.()
export const WORLD: Record<string, ComponentType<WorldProps>> = Object.fromEntries(
  WORLDS.map((t) => [t.id, lazy(() => load(t.id)!)]),
)
