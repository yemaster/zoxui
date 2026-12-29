'use client'

import { memo, useImperativeHandle, useLayoutEffect, useRef, type ComponentProps } from 'react'
import { Tabs as Base } from 'radix-ui'
import { withClass } from '../../lib/utils.js'
import { enableIndicatorDrag } from '../foundations/indicator-drag.js'
import { trackSelection, type IndicatorGesture } from '../foundations/selection.js'
import { animateContentChange } from '../foundations/use-content-transition.js'

export type TabsProps = ComponentProps<typeof Base.Root> & {
  /** Set to false for shared editors, previews and other persistent content. */
  animateContent?: boolean
}

export function Tabs({ className, animateContent = true, onValueChange, ...props }: TabsProps) {
  // Radix reports both focus and mousedown for the same controlled selection.
  // Keep separate gestures independent even when the parent declines a change.
  let pending: string | undefined
  function select(value: string) {
    if (pending === value) return
    pending = value
    queueMicrotask(() => { pending = undefined })
    onValueChange?.(value)
  }
  return <Base.Root data-slot="tabs" data-static={!animateContent || undefined}
    className={withClass('zx-tabs', className)}
    onValueChange={props.value === undefined || !onValueChange ? onValueChange : select} {...props} />
}

export type TabsListProps = Omit<ComponentProps<typeof Base.List>, 'draggable'> & {
  draggable?: boolean
  variant?: 'default' | 'line'
  size?: 'default' | 'sm'
  /** Fill the row, sharing available width between tabs. */
  grow?: boolean
  /** Give an overlaid tab strip a single raised backdrop. */
  floating?: boolean
}

// Radix activates manual and automatic tabs on mousedown. A click alone is ignored.
const dragTabs: IndicatorGesture = (list, items, selected) =>
  enableIndicatorDrag(list, items, selected, target => {
    target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
  })

export function TabsList({ className, variant = 'default', size = 'default', grow, floating, draggable = true, ref, ...props }: TabsListProps) {
  const list = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => list.current!, [])
  useLayoutEffect(() => {
    const node = list.current
    if (!node) return
    const root = node.closest('.zx-tabs')
    return trackSelection(node, '[role="tab"]', '[aria-selected="true"]', {
      gesture: draggable ? dragTabs : undefined,
      directionRoot: root,
      onChange(item) {
        if (root?.hasAttribute('data-static')) return
        const id = item.getAttribute('aria-controls')
        const panel = id && (item.getRootNode() as Document | ShadowRoot).getElementById(id)
        if (panel) animateContentChange(panel)
      },
    })
  }, [draggable])
  return (
    <Base.List
      ref={list}
      data-slot="tabs-list"
      data-slide={draggable || undefined}
      data-variant={variant}
      data-size={size}
      data-grow={grow || undefined}
      data-floating={floating || undefined}
      className={withClass('zx-tabs-list zx-strip', className)}
      {...props}
    />
  )
}

// Keep keyboard focus visible. Radix's programmatic focus can carry a previous
// keyboard ring into a pointer selection before the browser handles mousedown.
const pointerFocus = { focusVisible: false, preventScroll: true }

export function TabsTrigger({ className, onMouseDown, ...props }: ComponentProps<typeof Base.Trigger>) {
  return (
    <Base.Trigger data-slot="tabs-trigger" className={withClass('zx-tabs-trigger', className)}
      onMouseDown={event => {
        onMouseDown?.(event)
        if (!event.defaultPrevented && !props.disabled && event.button === 0 && !event.ctrlKey) {
          event.currentTarget.focus(pointerFocus)
        }
      }}
      {...props} />
  )
}

export const TabsContent = /* @__PURE__ */ memo(function TabsContent({ className, ...props }: ComponentProps<typeof Base.Content>) {
  return <Base.Content data-slot="tabs-content" className={withClass('zx-tabs-content', className)} {...props} />
})
