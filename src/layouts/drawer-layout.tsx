'use client'

import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { PanelLeft } from 'lucide-react'
import { BottomNav } from '../components/ui/bottom-nav.js'
import { Button } from '../components/ui/button.js'
import { cn } from '../lib/utils.js'
import { Navigation, type LayoutNavItem } from './navigation.js'

export type DrawerLayoutProps = Omit<ComponentProps<'div'>, 'title' | 'draggable'> & {
  brand: ReactNode
  items: readonly LayoutNavItem[]
  title: ReactNode
  actions?: ReactNode
  sidebarFooter?: ReactNode
  defaultCollapsed?: boolean
  /** Drag the current item in the mobile tab bar to switch destinations. */
  draggable?: boolean
  navigationLabel?: string
}

export function DrawerLayout({
  brand, items, title, actions, sidebarFooter, defaultCollapsed = false,
  navigationLabel, draggable = true, children, className, ...props
}: DrawerLayoutProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const sidebar = useId()
  const label = navigationLabel ?? '侧边导航'

  return (
    <div data-slot="drawer-layout" className={cn('zx-drawer-layout', className)} {...props}>
      <aside className="zx-drawer-sidebar" id={sidebar} inert={collapsed}>
        <div className="zx-layout-brand">{brand}</div>
        <Navigation items={items} label={label} />
        {sidebarFooter}
      </aside>
      <main className="zx-drawer-main">
        <div className="zx-layout-heading">
          <Button variant="ghost" size="icon" className="zx-drawer-toggle"
            aria-controls={sidebar} aria-expanded={!collapsed} aria-label={label}
            onClick={() => setCollapsed(!collapsed)}>
            <PanelLeft aria-hidden />
          </Button>
          <h1 className="zx-layout-title">{title}</h1>
          {actions && <div className="zx-layout-actions">{actions}</div>}
        </div>
        <div className="zx-drawer-content">{children}</div>
      </main>
      <BottomNav items={items} position="absolute" draggable={draggable} aria-label={navigationLabel} />
    </div>
  )
}
