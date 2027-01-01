import type { Kind } from '../templates/kit'
export const FN: Record<string, [string, string]>,
  KINDS: Kind[],
  KIND: Record<Kind, [string, string]>,
  TWO: Record<Kind, 'must' | 'may' | 'no'>,
  SETS: Record<Kind, Record<string, [string, number, number?][]>>,
  OFFER: Record<Kind, string[]>
export function fnName(f: { kind: string; name?: string }, l: string): string
export function title(d: { kind: Kind; a: string; b?: string }, l?: string): string
