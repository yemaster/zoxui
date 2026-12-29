'use client'

import { useLayoutEffect, useRef } from 'react'
import { durationMs } from '../../lib/duration.js'

// For content that stays mounted. Match the fast feedback used by Tabs.
export function animateContentChange(node: HTMLElement) {
  if (!node.animate) return
  const style = getComputedStyle(node)
  const duration = durationMs(style, 'fast')
  if (!duration || node.closest('[inert]')) return
  const animation = node.animate({ opacity: [.65, 1] }, { duration, easing: style.getPropertyValue('--ease-out').trim() })
  return () => animation.cancel()
}

// Skip first paint. Keep focus, scroll and form state, even during rapid changes.
export function useContentTransition<T extends HTMLElement = HTMLDivElement>(value: unknown) {
  const ref = useRef<T>(null)
  const previous = useRef(value)
  useLayoutEffect(() => {
    if (Object.is(previous.current, value)) return
    previous.current = value
    if (ref.current) return animateContentChange(ref.current)
  }, [value])
  return ref
}
