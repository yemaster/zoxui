import type { ThemeProps } from '../app/theme'

export type Value = string | number | boolean

export type Control = {
  label: string
  prop?: string
  initial: Value
  options?: readonly Value[]
  names?: readonly string[]
  min?: number
  max?: number
  step?: number
  /** Display an inherited value without hard-coding it into copied JSX. */
  automatic?: (theme: ThemeProps['theme'], values: Partial<Options>) => number
  required?: boolean
  placeholder?: string
  reset?: boolean
  advanced?: boolean
  variants?: readonly string[]
  disabledWhen?: Record<string, readonly Value[]>
}

export type Controls = Record<string, Control>
type ControlValue<T extends Control> =
  T extends { readonly options: readonly (infer V)[] } ? V :
  T['initial'] extends string ? string :
  T extends { readonly automatic: unknown } ? number | undefined :
  T['initial'] extends number ? number : boolean

export type Values<C extends Controls> = { [K in keyof C]: ControlValue<C[K]> }
export type Options = Record<string, Value>
export type Preset = { label: string; values: Options }

export function initialValues(controls: Controls): Partial<Options> {
  return Object.fromEntries(Object.entries(controls).map(([key, field]) => [key, field.automatic ? undefined : field.initial]))
}
