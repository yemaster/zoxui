'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Button, type ButtonProps } from './button.js'
import { jump, useScrollTarget, viewport, watchScroll, type ScrollTarget } from './scroll-target.js'

export type BackTopProps = Omit<ButtonProps, 'asChild' | 'type'> & {
  target?: ScrollTarget
  threshold?: number
  smooth?: boolean
  placement?: 'start' | 'end'
  inset?: number
}

export function BackTop({
  target, threshold = 200, smooth = true, placement = 'end', inset = 16,
  onClick, style, children, ...props
}: BackTopProps) {
  const root = useScrollTarget(target)
  const [visible, setVisible] = useState(false)
  const always = threshold <= 0
  useEffect(() => {
    if (always) return
    const node = viewport(root)
    if (!node) return
    let shown: boolean | undefined
    return watchScroll(node, top => {
      const next = top >= threshold
      if (shown !== next) setVisible(shown = next)
    })
  }, [root, threshold, always])

  if (!always && !visible) return null
  return (
    <Button data-slot="back-top" aria-label="回到顶部" size="icon" variant="secondary" {...props}
      style={{
        position: root === 'window' ? 'fixed' : 'absolute',
        insetBlockEnd: inset, [placement === 'end' ? 'insetInlineEnd' : 'insetInlineStart']: inset,
        zIndex: 1, boxShadow: 'var(--shadow-sm)', ...style,
      }}
      onClick={event => {
        onClick?.(event)
        const node = viewport(root)
        if (!node || event.defaultPrevented) return
        if (root !== 'window' && event.currentTarget.matches(':focus-visible')) {
          root.current?.focus({ preventScroll: true })
        }
        jump(node, 0, smooth)
      }}>
      {children ?? <ArrowUp aria-hidden />}
    </Button>
  )
}
