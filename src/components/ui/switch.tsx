'use client'

import type { ComponentProps } from 'react'
import { Switch as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'

export type SwitchProps = ComponentProps<typeof Base.Root> & { size?: 'sm' | 'default' | 'lg' }

export function Switch({ className, size = 'default', ...props }: SwitchProps) {
  return (
    <Base.Root data-slot="switch" data-size={size} className={cn('zx-switch', className)} {...props}>
      <Base.Thumb data-slot="switch-thumb" className="zx-switch-thumb" />
    </Base.Root>
  )
}
