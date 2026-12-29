'use client'

import { useCallback, type ComponentProps, type CSSProperties, type KeyboardEvent } from 'react'
import { Navigation, type LayoutNavItem } from '../../layouts/navigation.js'
import { limit, withClass } from '../../lib/utils.js'
import { enableIndicatorDrag } from '../foundations/indicator-drag.js'
import type { MaterialProps } from './material.js'

export type { LayoutNavItem } from '../../layouts/navigation.js'

export type BottomNavProps = Omit<ComponentProps<'div'>, 'children' | 'draggable'> &
  Pick<MaterialProps, 'blur' | 'tint' | 'refraction'> & {
    items: readonly LayoutNavItem[]
    position?: 'fixed' | 'absolute' | 'inline'
    variant?: 'auto' | 'solid' | 'glass' | 'liquid'
    draggable?: boolean
  }

// The lens only has a box when liquid glass is visible. CSS also handles
// reduced transparency, forced colors, and desktop/mobile breakpoints.
function observeLens(node: HTMLSpanElement, distance: number) {
  if (!distance || typeof ResizeObserver === 'undefined') return
  let revision = 0
  let release: (() => void) | undefined
  const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
    const current = ++revision
    release?.()
    release = undefined
    if (width && height) {
      import('../foundations/bottom-lens.js').then(({ attachBottomLens }) => {
        if (current === revision) release = attachBottomLens(node, width, height, distance)
      }, () => {}) // The transparent surface still works without displacement.
    }
  })
  observer.observe(node)
  return () => {
    revision++
    observer.disconnect()
    release?.()
  }
}

// Preserve native link and button activation. Arrow keys only move focus.
function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const { target, key } = event
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !(target instanceof HTMLElement) || !target.matches('.zx-nav-entry')) return
  const row = target.parentElement!
  let next: Element | null
  if (key === 'Home') next = row.firstElementChild
  else if (key === 'End') next = row.lastElementChild
  else if (key === 'ArrowLeft' || key === 'ArrowRight') {
    next = (key === 'ArrowRight') !== (getComputedStyle(row).direction === 'rtl')
      ? target.nextElementSibling ?? row.firstElementChild
      : target.previousElementSibling ?? row.lastElementChild
  } else return
  event.preventDefault()
  if (next instanceof HTMLElement) next.focus()
}


export function BottomNav({
  items, position = 'fixed', variant = 'auto', draggable = true,
  blur, tint, refraction, className, onKeyDown, 'aria-label': label = '底部导航', ...props
}: BottomNavProps) {
  const distance = limit(refraction, 24, 10)
  const lens = useCallback((node: HTMLSpanElement | null) => {
    if (node) return observeLens(node, distance)
  }, [distance])
  if (!items.length) return null
  const overrides = blur == null && tint == null ? undefined : {
    '--bar-blur': blur == null ? undefined : limit(blur, 40, 0) + 'px',
    '--bar-tint': tint == null ? undefined : `color-mix(in srgb, var(--card) ${limit(tint, 100, 40)}%, transparent)`,
  } as CSSProperties
  return (
    <div data-slot="bottom-nav" className={withClass('zx-bottom-nav zx-plate', className)}
      data-position={position} data-variant={variant} data-liquid={variant === 'liquid' ? '' : undefined}
      onKeyDown={onKeyDown ? event => { onKeyDown(event); moveFocus(event) } : moveFocus} {...props}>
      <span aria-hidden ref={variant === 'auto' || variant === 'liquid' ? lens : undefined} style={overrides} />
      <Navigation items={items} label={label} horizontal gesture={draggable ? enableIndicatorDrag : undefined} />
    </div>
  )
}
