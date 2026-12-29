'use client'

import { memo, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Menu } from 'lucide-react'
import { Button } from '../components/ui/button.js'
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../components/ui/sheet.js'
import { enableIndicatorDrag } from '../components/foundations/indicator-drag.js'
import { navigationButton, useNavigationIndicator, type IndicatorGesture } from '../components/foundations/navigation.js'
import { cn } from '../lib/utils.js'

export type LayoutNavItem = {
  label: string
  icon?: ReactNode
  active?: boolean
  /** A heading for consecutive sidebar entries. */
  group?: string
} & ({ href: string; onClick?: () => void } | { href?: never; onClick: () => void })

function itemKey(item: LayoutNavItem) {
  return item.href ?? (item.group ?? '') + '/' + item.label
}

type NavigationProps = { items: readonly LayoutNavItem[]; label: string }

// Stable entries (notably in long documentation sidebars) skip the button and slot render.
const NavigationEntry = memo(function NavigationEntry({ item, heading, close: Close }: {
  item: LayoutNavItem
  heading?: string
  close?: typeof SheetClose
}) {
  const { label, icon, active, onClick, href } = item
  const entry = navigationButton(<>{icon}{label}</>, href, { onClick, 'aria-current': active ? 'page' : undefined })
  return <>
    {heading && <div className="zx-nav-group">{heading}</div>}
    {Close ? <Close asChild>{entry}</Close> : entry}
  </>
})

export const Navigation = memo(function Navigation({ items, label, gesture, horizontal, close }: NavigationProps & {
  gesture?: IndicatorGesture
  horizontal?: boolean
  close?: typeof SheetClose
}) {
  const list = useNavigationIndicator(!!horizontal, gesture)
  return (
    <nav ref={list} data-slide={gesture && true} aria-label={label}
      className={horizontal ? 'zx-nav zx-nav-row zx-strip' : 'zx-nav zx-nav-list zx-strip'}>
      {items.map((item, index) => (
        <NavigationEntry key={itemKey(item)}
          item={item} close={close}
          heading={!horizontal && item.group !== items[index - 1]?.group ? item.group : undefined} />
      ))}
    </nav>
  )
})

export function NavigationSheet({ items, label, className, showLabel }: NavigationProps & {
  className: string
  showLabel?: boolean
}) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)

  // Observe the actual trigger so container breakpoints and viewport changes
  // follow the same path. Closed navigation never subscribes to resize events.
  useEffect(() => {
    const button = trigger.current
    if (!open || !button) return
    if (!button.offsetWidth) {
      setOpen(false)
      return
    }
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) setOpen(false)
    })
    observer.observe(button)
    return () => observer.disconnect()
  }, [open])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger ref={trigger} asChild>
        <Button variant="ghost" size={showLabel ? 'sm' : 'icon'} aria-label={label} className={className}>
          <Menu aria-hidden />{showLabel && label}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" aria-describedby={undefined} className="zx-nav-sheet"
        onOpenAutoFocus={event => {
          const active = (event.target as HTMLElement).querySelector<HTMLElement>('[aria-current="page"]')
          if (active) {
            event.preventDefault()
            active.focus()
          }
        }}
        onCloseAutoFocus={event => {
          const button = trigger.current
          if (!button || button.offsetWidth) return
          // Scope the focus return to this header or docs sidebar.
          const layout = button.closest('.zx-top-nav-inner, .zx-docs-body')
          const nav = layout?.querySelector(':scope > .zx-nav, :scope > aside:not([inert]) > .zx-nav')
          const target = nav?.querySelector<HTMLElement>('.zx-nav-entry[aria-current]') ??
            nav?.querySelector<HTMLElement>('.zx-nav-entry')
          if (target) {
            event.preventDefault()
            target.focus({ preventScroll: true })
          }
        }}>
        <SheetHeader><SheetTitle>{label}</SheetTitle></SheetHeader>
        <Navigation items={items} label={label} close={SheetClose} />
      </SheetContent>
    </Sheet>
  )
}

export type TopNavProps = Omit<ComponentProps<'header'>, 'children' | 'draggable'> & {
  draggable?: boolean
  brand: ReactNode
  items?: readonly LayoutNavItem[]
  actions?: ReactNode
  sticky?: boolean
  /** Collapse below 32, 48 (default), or 64 rem of available width. */
  collapseAt?: 'sm' | 'md' | 'lg'
  navigationLabel?: string
}

export function TopNav({
  brand, items = [], actions, sticky = true, collapseAt = 'md', navigationLabel = '主导航',
  draggable = true, className, ...props
}: TopNavProps) {
  return (
    <header data-slot="top-nav" className={cn('zx-top-nav', sticky && 'zx-top-nav-sticky', className)} {...props}>
      <div className="zx-top-nav-inner" data-zx-collapse={collapseAt}>
        {items.length > 0 && <NavigationSheet items={items} label={navigationLabel} className="zx-top-nav-menu" />}
        <div className="zx-layout-brand">{brand}</div>
        {items.length > 0 && <Navigation items={items} gesture={draggable ? enableIndicatorDrag : undefined} label={navigationLabel} horizontal />}
        {actions && <div className="zx-layout-actions">{actions}</div>}
      </div>
    </header>
  )
}
