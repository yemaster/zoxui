'use client'

import type { ComponentProps } from 'react'
import { Check, Minus } from 'lucide-react'
import { Checkbox as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'

export function Checkbox({ className, ...props }: ComponentProps<typeof Base.Root>) {
  return (
    <Base.Root data-slot="checkbox" className={cn('zx-checkbox', className)} {...props}>
      <Base.Indicator forceMount data-slot="checkbox-indicator" className="zx-checkbox-indicator">
        <Check size={14} aria-hidden />
        <Minus size={14} aria-hidden />
      </Base.Indicator>
    </Base.Root>
  )
}
