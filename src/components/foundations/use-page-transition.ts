'use client'

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { durationMs } from '../../lib/duration.js'

const cell = { gridArea: '1 / 1' }
const surface = { ...cell, transformOrigin: 'top left', zIndex: 1 }
const focus = { preventScroll: true }

// Keep the detail page at its final layout. A uniform scale preserves the
// typography while a rounded crop grows from the selected row towards the right.
export function animatePage(page: HTMLElement, source: HTMLElement, closing: boolean, running?: Animation | null) {
  if (!page.animate || !source.isConnected) return null
  const style = getComputedStyle(page)
  const duration = durationMs(style, closing ? 'normal' : 'slow')
  if (!duration || (running?.playState === 'running' && !running.currentTime)) {
    running?.cancel()
    return null
  }
  if (running?.playState === 'running') {
    running.reverse()
    return running
  }

  const from = source.getBoundingClientRect()
  const to = page.getBoundingClientRect()
  if (!from.width || !from.height || !to.width || !to.height) return null
  // Convert viewport offsets back to CSS pixels inside a scaled preview.
  const x = (from.left - to.left) * page.offsetWidth / to.width
  const y = (from.top - to.top) * page.offsetHeight / to.height
  const scale = Math.max(from.width / to.width, page.ownerDocument.documentElement.dataset.motion === 'subtle' ? .98 : .9)
  const right = Math.max(0, 1 - from.width / (to.width * scale)) * 100
  const bottom = Math.max(0, 1 - from.height / (to.height * scale)) * 100
  const radius = Math.min(source.offsetHeight / 2, parseFloat(getComputedStyle(source).borderRadius) || 0)
  const frames = [
    { opacity: 0, visibility: 'visible', transform: `translate(${x}px, ${y}px) scale(${scale})`, clipPath: `inset(0 ${right}% ${bottom}% 0 round ${radius}px)` },
    { opacity: 1, visibility: 'visible', transform: 'none', clipPath: `inset(0 round ${style.borderRadius || '0px'})` },
  ]
  // Fade through to the real row before React removes the cropped detail.
  // Reversing the path keeps the same initial velocity in both directions.
  return page.animate(closing ? frames.reverse() : frames, {
    duration, easing: style.getPropertyValue('--ease-shift').trim(),
    fill: closing ? 'both' : 'backwards',
  })
}

/** Put the list and detail side by side in the JSX as children of one Grid. */
export function usePageTransition<T>() {
  const [item, setItem] = useState<T | null>(null)
  const origin = useRef<HTMLElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const flight = useRef<Animation>(null)

  useLayoutEffect(() => {
    if (item === null) {
      origin.current?.focus(focus)
      origin.current = null
      return
    }
    if (!page.current || !origin.current) return
    page.current.focus(focus)
    flight.current = animatePage(page.current, origin.current, false)
    return () => {
      const animation = flight.current
      if (animation) {
        animation.onfinish = null
        animation.cancel()
        flight.current = null
      }
    }
  }, [item])

  function open(value: T, source: HTMLElement) {
    origin.current = source
    setItem(() => value)
  }

  function back() {
    if (!page.current || !origin.current || flight.current?.onfinish) return
    const animation = animatePage(page.current, origin.current, true, flight.current)
    if (!animation) return setItem(null)
    flight.current = animation
    animation.onfinish = () => setItem(null)
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return
    event.preventDefault()
    event.stopPropagation()
    back()
  }

  return {
    item, open, back,
    list: { style: cell, inert: item !== null },
    detail: { style: surface, ref: page, tabIndex: -1, onKeyDown },
  }
}
