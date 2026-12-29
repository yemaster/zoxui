'use client'

import type { ComponentProps } from 'react'
import { Progress as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'

export function Progress({ className, value, max = 100, ...props }: ComponentProps<typeof Base.Root>) {
  const limit = max && max > 0 ? max : 100
  const current = value == null ? null : Math.max(0, Math.min(limit, value))
  return (
    <Base.Root
      data-slot="progress"
      className={cn('zx-progress', className)}
      max={limit}
      value={current}
      {...props}
    >
      <Base.Indicator
        data-slot="progress-indicator"
        className="zx-progress-indicator"
        style={current == null ? undefined : { transform: `scaleX(${current / limit})` }}
      />
    </Base.Root>
  )
}
