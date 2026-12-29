'use client'

import type { ComponentProps } from 'react'
import { RadioGroup as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'

export function RadioGroup({ className, ...props }: ComponentProps<typeof Base.Root>) {
  return <Base.Root data-slot="radio-group" className={cn('zx-radio-group', className)} {...props} />
}

export function RadioGroupItem({ className, ...props }: ComponentProps<typeof Base.Item>) {
  return (
    <Base.Item data-slot="radio-group-item" className={cn('zx-radio', className)} {...props}>
      <Base.Indicator forceMount data-slot="radio-group-indicator" className="zx-radio-indicator" />
    </Base.Item>
  )
}
