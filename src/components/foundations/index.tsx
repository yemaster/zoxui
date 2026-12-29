import { Fold } from './fold.js'
import type { ComponentProps, CSSProperties, HTMLAttributes } from 'react'
import { withClass } from '../../lib/utils.js'

type Space = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16
export type StackProps = ComponentProps<'div'> & {
  direction?: 'row' | 'column'
  align?: 'start' | 'center' | 'end' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'between'
  gap?: Space
  wrap?: boolean
  width?: 'full'
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
}

export function Stack({
  direction, align, justify, gap = 3, wrap, width, maxWidth, className, ...props
}: StackProps) {
  return (
    <div data-slot="stack" className={withClass('zx-stack', className)} data-direction={direction}
      data-align={align} data-justify={justify} data-gap={gap} data-wrap={wrap || undefined}
      data-width={width} data-max-width={maxWidth} {...props} />
  )
}

export type GridProps = ComponentProps<'div'> & {
  minWidth?: 'xs' | 'sm' | 'md' | 'lg'
  gap?: Space
  /** Positive height in px to reserve while offscreen items skip layout. */
  estimatedItemHeight?: number
}

export function Grid({ minWidth, gap = 4, estimatedItemHeight = 0, className, style, ...props }: GridProps) {
  const defer = estimatedItemHeight > 0 && Number.isFinite(estimatedItemHeight)
  return <div data-slot="grid" className={withClass(defer ? 'zx-grid zx-grid-auto' : 'zx-grid', className)}
    style={defer ? { '--zx-row': estimatedItemHeight + 'px', ...style } as CSSProperties : style}
    data-min-width={minWidth} data-gap={gap} {...props} />
}

export type TextProps = HTMLAttributes<HTMLElement> & {
  as?: 'span' | 'p' | 'strong' | 'small' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  tone?: 'default' | 'muted' | 'primary' | 'success' | 'destructive'
  weight?: 'regular' | 'medium' | 'semibold' | 'bold'
}

export function Text({ as: Tag = 'span', size, tone, weight, className, ...props }: TextProps) {
  return (
    <Tag data-slot="text" className={withClass('zx-text', className)}
      data-size={size} data-tone={tone} data-weight={weight} {...props} />
  )
}

export type MotionProps = ComponentProps<'div'> & {
  /** Control expansion and retain the content until it has fully closed. */
  open?: boolean
  effect?: 'fade' | 'slide-up' | 'scale' | 'slide-in' | 'slide-down'
  duration?: 'fast' | 'normal' | 'slow'
}

export function Motion({ open, effect = 'fade', duration, className, ...props }: MotionProps) {
  if (open !== undefined) return <Fold speed={duration}>{open && <div data-slot="motion" className={className} {...props} />}</Fold>
  return <div data-slot="motion" className={withClass('zx-motion', className)} data-effect={effect} data-duration={duration} {...props} />
}
