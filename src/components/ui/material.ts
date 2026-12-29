import { useMemo, type CSSProperties, type Ref } from 'react'
import { limit } from '../../lib/utils.js'
import { attachLens } from '../foundations/lens.js'

export type MaterialProps = {
  /** Exterior shadow. Leave unset to use the component's elevation. */
  shadow?: 'auto' | 'none' | 'xs' | 'sm' | 'md' | 'lg'
  /** Background blur in CSS pixels, 0–40. */
  blur?: number
  /** Opacity of the theme surface, 0–100. */
  tint?: number
  /** Background saturation, 0–200. */
  saturation?: number
  /** Strength of the static edge reflection, 0–100. */
  shine?: number
  /** Maximum edge displacement in CSS pixels for liquid glass, 0–24. */
  refraction?: number
  /** Text and unselected icons on liquid glass. Auto follows the backdrop. */
  foreground?: 'auto' | 'light' | 'dark'
}

const defaultRefraction = 8

type Surface = MaterialProps & { variant?: string; className?: string; style?: CSSProperties; ref?: Ref<HTMLDivElement> }

// Keep image sampling out of the initial bundle for ordinary cards and toolbars.
let contrast: Promise<typeof import('./liquid-contrast.js')> | undefined

function observeLiquid(node: HTMLElement, autoLens: boolean) {
  let active = true
  let stop: (() => void) | undefined
  contrast ??= import('./liquid-contrast.js')
  contrast.then(({ observeContrast }) => {
    if (active) stop = observeContrast(node, autoLens ? () => attachLens(node, defaultRefraction) : undefined)
  }, () => { contrast = undefined }) // Retain the theme foreground if the chunk is unavailable.
  return () => { active = false; stop?.() }
}

// All mounted surfaces share one listener. Do not fetch the contrast code
// or build a filter when the system requests an opaque surface.
let reduced: MediaQueryList | undefined
const effects = /* @__PURE__ */ new Set<(enabled: boolean) => void>()
function refresh({ matches }: MediaQueryListEvent) {
  for (const sync of effects) sync(!matches)
}

function observeMaterial(node: HTMLElement, distance: number, auto: boolean, autoLens: boolean) {
  const media = reduced ??= matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active), (prefers-contrast: more)')
  let release: (() => void) | undefined
  let stop: (() => void) | undefined
  function sync(enabled: boolean) {
    stop?.()
    release?.()
    release = enabled && distance ? attachLens(node, distance) : undefined
    stop = enabled && auto ? observeLiquid(node, autoLens) : undefined
  }
  if (!effects.size) media.onchange = refresh
  effects.add(sync)
  sync(!media.matches)
  return () => {
    effects.delete(sync)
    if (!effects.size) media.onchange = null
    sync(false)
  }
}

export function useMaterial<T extends Surface>(props: T) {
  const { variant, className, shadow, blur, tint, saturation, shine, refraction, foreground = 'auto', ref, style, ...rest } = props
  const liquid = variant === 'liquid'
  const auto = liquid && foreground === 'auto'
  const ink = liquid && !auto ? foreground : undefined
  // An explicit distance always wins. With both settings on auto, reuse
  // the contrast sample to avoid refracting blank surfaces.
  const autoLens = auto && refraction == null
  const distance = liquid && !autoLens ? limit(refraction, 24, defaultRefraction) : 0
  const target = useMemo(() => {
    if (!auto && !distance) return ref
    return (node: HTMLDivElement | null) => {
      if (!node) return
      const stop = observeMaterial(node, distance, auto, autoLens)
      if (ref && typeof ref !== 'function') ref.current = node
      const cleanup = typeof ref === 'function' ? ref(node) : undefined
      return () => {
        stop()
        if (cleanup) cleanup()
        else if (typeof ref === 'function') ref(null)
        else if (ref) ref.current = null
      }
    }
  }, [ref, distance, auto, autoLens])
  // The stylesheet supplies all defaults, including the theme-specific tint.
  // Only write overrides. A plain or preset card never allocates inline styles.
  const glass = liquid || variant === 'glass'
  const lift = shadow !== 'auto' && shadow
  if (lift || glass && (tint != null || shine != null || blur != null || saturation != null)) {
    const overrides: Record<string, string | number> = {}
    if (lift) overrides['--zx-shadow'] = lift === 'none' ? '0 0 transparent' : `var(--shadow-${lift})`
    const opacity = glass ? limit(tint, 100, -1) : -1
    if (opacity >= 0) overrides['--zx-tint'] = `color-mix(in srgb, var(--card) ${opacity}%, transparent)`
    if (glass && shine != null) overrides['--zx-shine'] = limit(shine, 100, liquid ? 70 : 25) / 100
    if (glass && (blur != null || saturation != null)) {
      const radius = blur == null && !liquid ? 'var(--blur)' : limit(blur, 40, liquid ? .25 : 22) + 'px'
      overrides['--zx-backdrop'] = `blur(${radius}) saturate(${limit(saturation, 200, 100)}%)`
    }
    const custom = (style ? Object.assign(overrides, style) : overrides) as CSSProperties
    return { rest, variant, ink, className, style: custom, ref: target }
  }
  return { rest, variant, ink, className, style, ref: target }
}
