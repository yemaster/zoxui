'use client'

import { type ComponentProps, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '../components/ui/button.js'
import { cn } from '../lib/utils.js'
import { Navigation, NavigationSheet, type LayoutNavItem } from './navigation.js'

export type DocsLayoutProps = ComponentProps<'div'> & {
  header?: ReactNode
  items: readonly LayoutNavItem[]
  toc?: ReactNode
  navigationLabel?: string
  tocLabel?: string
}

export function DocsLayout({
  header, items, toc, navigationLabel = '文档导航', tocLabel = '本页目录', children, className, ...props
}: DocsLayoutProps) {
  const [expanded, setExpanded] = useState(false)
  const tocId = useId()
  const opener = useRef<HTMLButtonElement>(null)
  const outline = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!expanded) return
    const dismiss = (event: Event) => {
      if (!outline.current?.contains(event.target as Node)) setExpanded(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [expanded])

  return (
    <div data-slot="docs-layout" className={cn('zx-docs-layout', className)} {...props}>
      {header}
      <div className="zx-docs-body" data-toc={Boolean(toc)}>
        <aside className="zx-docs-sidebar">
          <Navigation items={items} label={navigationLabel} />
        </aside>
        <NavigationSheet items={items} label={navigationLabel} className="zx-docs-menu" showLabel />
        {toc && (
          <aside ref={outline} className="zx-docs-toc" aria-label={tocLabel} onKeyDown={event => {
            if (expanded && event.key === 'Escape') {
              setExpanded(false)
              opener.current?.focus({ preventScroll: true })
            }
          }}>
            <Button ref={opener} className="zx-docs-toc-trigger" size="sm" variant="ghost" aria-expanded={expanded}
              aria-controls={tocId} onClick={() => setExpanded(!expanded)}>
              {tocLabel}<ChevronDown aria-hidden />
            </Button>
            <div id={tocId} className="zx-docs-toc-content" data-expanded={expanded}
              onClick={event => {
                if (event.target instanceof Element && event.target.closest('a, button')) setExpanded(false)
              }}>{toc}</div>
          </aside>
        )}
        <main className="zx-docs-main">{children}</main>
      </div>
    </div>
  )
}
