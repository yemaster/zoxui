import type { ComponentProps } from 'react'
import { withClass } from '../../lib/utils.js'
import { useMaterial, type MaterialProps } from './material.js'

export type { MaterialProps } from './material.js'

export type CardProps = ComponentProps<'div'> & MaterialProps & {
  variant?: 'default' | 'flat' | 'glass' | 'liquid'
}

export function Card(props: CardProps) {
  const { rest, variant, ink, className, style, ref } = useMaterial(props)
  return <div ref={ref} data-slot="card" data-variant={variant} data-zx-ink={ink}
    className={withClass('zx-card', className)} style={style} {...rest} />
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-header" className={withClass('zx-card-header', className)} {...props} />
}

export function CardTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-title" className={withClass('zx-card-title', className)} {...props} />
}

export function CardDescription({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-description" className={withClass('zx-card-description', className)} {...props} />
}

export function CardAction({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-action" className={withClass('zx-card-action', className)} {...props} />
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" className={withClass('zx-card-content', className)} {...props} />
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-footer" className={withClass('zx-card-footer', className)} {...props} />
}
