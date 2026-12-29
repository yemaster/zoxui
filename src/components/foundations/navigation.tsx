'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Button, type ButtonProps } from '../ui/button.js'
import { trackSelection, type IndicatorGesture } from './selection.js'

export type { IndicatorGesture }

export function useNavigationIndicator(enabled = true, gesture?: IndicatorGesture) {
  const list = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = list.current
    if (!enabled || !node) return
    return trackSelection(node, '.zx-nav-entry', '[aria-current]', { gesture })
  }, [enabled, gesture])
  return list
}

// Return the button itself so a surrounding SheetClose can pass its ref to the link.
export function navigationButton(
  content: ReactNode, href: string | undefined,
  props: ButtonProps & { 'data-key'?: string; 'data-split'?: boolean }, key?: string,
) {
  return (
    <Button key={key} asChild={href !== undefined} variant="ghost" className="zx-nav-entry" {...props}>
      {href !== undefined ? <a href={href}>{content}</a> : content}
    </Button>
  )
}
