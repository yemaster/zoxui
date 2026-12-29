import type { ComponentProps } from 'react'
import { Stack } from '../foundations/index.js'
import { cn } from '../../lib/utils.js'

export type SkeletonProps = Omit<ComponentProps<'div'>, 'children'> & {
  variant?: 'text' | 'avatar' | 'image'
  lines?: number
  animate?: boolean
}

export function Skeleton({ variant = 'text', lines = 3, animate = true, className, ...props }: SkeletonProps) {
  const count = Number.isFinite(lines) ? Math.max(1, Math.min(10, Math.floor(lines))) : 3
  return (
    <Stack className={cn('zx-skeleton', className)} width="full" direction="row" align="center"
      {...props} data-slot="skeleton" aria-hidden data-animate={animate || undefined}>
      {variant !== 'text' && <span data-shape={variant} />}
      <Stack gap={2} width="full">
        {Array.from({ length: count }, (_, index) => <span key={index} />)}
      </Stack>
    </Stack>
  )
}
