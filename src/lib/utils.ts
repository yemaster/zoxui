// Zox UI variants use semantic classes, so class composition needs no utility parser.
export { clsx as cn } from 'clsx'
export type { ClassValue } from 'clsx'

// Most components have one fixed class and at most one override.
export function withClass(base: string, extra?: string) {
  return extra ? base + ' ' + extra : base
}

export function limit(value: number | undefined, max: number, fallback: number) {
  return value !== undefined && Number.isFinite(value) ? Math.max(0, Math.min(value, max)) : fallback
}
