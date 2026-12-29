'use client'

import type { ComponentProps } from 'react'
import { Label as Base } from 'radix-ui'
import { withClass } from '../../lib/utils.js'

export function Label({ className, ...props }: ComponentProps<typeof Base.Root>) {
  return <Base.Root data-slot="label" className={withClass('zx-label', className)} {...props} />
}
