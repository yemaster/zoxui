'use client'

import type { ComponentProps } from 'react'
import { Popover as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'
import { FocusTrigger, useFocusReturn, withFocusReturn } from './return-focus.js'

export const Popover = /* @__PURE__ */ withFocusReturn(Base.Root, false)
export const PopoverAnchor = Base.Anchor
export const PopoverClose = Base.Close

export function PopoverTrigger(props: ComponentProps<typeof Base.Trigger>) {
  return <FocusTrigger><Base.Trigger data-slot="popover-trigger" {...props} /></FocusTrigger>
}

export type PopoverContentProps = ComponentProps<typeof Base.Content> & {
  container?: ComponentProps<typeof Base.Portal>['container']
}

export function PopoverContent({ className, container, ...props }: PopoverContentProps) {
  return (
    <Base.Portal container={container}>
      <Base.Content
        data-slot="popover-content"
        className={cn('zx-floating zx-popover', className)}
        sideOffset={6}
        collisionPadding={12}
        {...props}
        {...useFocusReturn(props)}
      />
    </Base.Portal>
  )
}

export function PopoverHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="popover-header" className={cn('zx-popover-header', className)} {...props} />
}

export function PopoverTitle({ className, ...props }: ComponentProps<'h3'>) {
  return <h3 data-slot="popover-title" className={cn('zx-popover-title', className)} {...props} />
}

export function PopoverDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="popover-description" className={cn('zx-dialog-description', className)} {...props} />
}
