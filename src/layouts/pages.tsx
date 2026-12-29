import type { ComponentProps, ReactNode } from 'react'
import { Card, CardContent, CardFooter, CardHeader } from '../components/ui/card.js'
import { cn } from '../lib/utils.js'

type PageProps = Omit<ComponentProps<'div'>, 'title'> & { title: ReactNode }

export type AuthLayoutProps = PageProps & {
  brand?: ReactNode
  cover?: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ brand, title, cover, footer, children, className, ...props }: AuthLayoutProps) {
  return (
    <div data-slot="auth-layout" className={cn('zx-auth-layout', className)} {...props}>
      <main className="zx-auth-main">
        {brand && <div className="zx-layout-brand">{brand}</div>}
        <Card className="zx-auth-card" variant={cover ? 'flat' : 'default'}>
          <CardHeader><h1 className="zx-layout-title">{title}</h1></CardHeader>
          <CardContent>{children}</CardContent>
          {footer && <CardFooter>{footer}</CardFooter>}
        </Card>
      </main>
      {cover && <div className="zx-auth-cover">{cover}</div>}
    </div>
  )
}

type PageWithHeader = PageProps & { header?: ReactNode; actions?: ReactNode }

export type LandingLayoutProps = PageWithHeader & {
  media?: ReactNode
  footer?: ReactNode
}

export function LandingLayout({
  header, title, actions, media, footer, children, className, ...props
}: LandingLayoutProps) {
  return (
    <div data-slot="landing-layout" className={cn('zx-landing-layout', className)} {...props}>
      {header}
      <main className="zx-page-container">
        <div className={cn('zx-landing-hero', media && 'zx-landing-split')}>
          <div className="zx-landing-intro">
            <h1 className="zx-layout-title">{title}</h1>
            {actions && <div className="zx-layout-actions">{actions}</div>}
          </div>
          {media && <div className="zx-landing-media">{media}</div>}
        </div>
        {children}
      </main>
      {footer && <footer className="zx-page-container">{footer}</footer>}
    </div>
  )
}

export type AdminLayoutProps = PageWithHeader & {
  metrics?: ReactNode
}

export function AdminLayout({ header, title, actions, metrics, children, className, ...props }: AdminLayoutProps) {
  return (
    <div data-slot="admin-layout" className={cn('zx-admin-layout', className)} {...props}>
      {header}
      <main className="zx-page-container">
        <div className="zx-layout-heading">
          <h1 className="zx-layout-title">{title}</h1>
          {actions && <div className="zx-layout-actions">{actions}</div>}
        </div>
        {metrics && <div className="zx-admin-metrics">{metrics}</div>}
        {children}
      </main>
    </div>
  )
}
