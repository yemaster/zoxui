'use client'

import { useImperativeHandle, useRef, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { withClass } from '../../lib/utils.js'
import { ScrollContext } from './scroll-target.js'
import type { ScrollbarProps } from './scrollbar.js'
export { Scrollbar, type ScrollbarProps } from './scrollbar.js'
export type { ScrollTarget } from './scroll-target.js'

export type ScrollAreaProps = ComponentProps<'div'> & {
  height?: number | string
  orientation?: 'vertical' | 'horizontal' | 'both'
  variant?: 'plain' | 'inset'
  scrollbar?: 'auto' | 'thin' | 'none' | ReactElement<ScrollbarProps>
  contain?: boolean
  header?: ReactNode
  floating?: ReactNode
}

const frame = { position: 'relative', minWidth: 0, width: '100%' } as const
const inset = { borderRadius: 'var(--radius-lg)', padding: 'var(--space-4)', background: 'var(--muted)' }

export function ScrollArea({
  ref, height, orientation = 'vertical', variant = 'plain', scrollbar = 'thin', contain = true,
  header, floating, className, style, children, ...props
}: ScrollAreaProps) {
  const area = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => area.current!, [])
  return (
    <ScrollContext value={area}>
      <div style={frame}>
        {header && <div style={{ marginBlockEnd: 'var(--space-3)' }}>{header}</div>}
        <div data-slot="scroll-area" className={withClass('zx-scroll-area', className)}
          ref={area} tabIndex={0} role="region" aria-label="滚动区域"
          style={{
            boxSizing: 'border-box', height, scrollbarWidth: typeof scrollbar === 'string' ? scrollbar : undefined,
            overscrollBehavior: contain ? 'contain' : 'auto',
            overflowX: orientation === 'vertical' ? 'hidden' : 'auto',
            overflowY: orientation === 'horizontal' ? 'hidden' : 'auto',
            ...(variant === 'inset' && inset), ...style,
          }}
          {...props}>
          {children}
        </div>
        {typeof scrollbar !== 'string' && scrollbar}
        {floating}
      </div>
    </ScrollContext>
  )
}
