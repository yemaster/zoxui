'use client'

import type { ComponentProps } from 'react'
import { X } from 'lucide-react'
import { Dialog as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'
import { FocusTrigger, useFocusReturn, withFocusReturn } from './return-focus.js'
import { buttonVariants } from './button.js'

export const Dialog = /* @__PURE__ */ withFocusReturn(Base.Root)
export const DialogPortal = Base.Portal

export function DialogTrigger(props: ComponentProps<typeof Base.Trigger>) {
  return <FocusTrigger><Base.Trigger data-slot="dialog-trigger" {...props} /></FocusTrigger>
}

export function DialogClose(props: ComponentProps<typeof Base.Close>) {
  return <Base.Close data-slot="dialog-close" {...props} />
}

export function DialogOverlay({ className, ...props }: ComponentProps<typeof Base.Overlay>) {
  return <Base.Overlay data-slot="dialog-overlay" className={cn('zx-overlay', className)} {...props} />
}

export type DialogContentProps = ComponentProps<typeof Base.Content> & {
  showCloseButton?: boolean
  closeLabel?: string
  container?: ComponentProps<typeof Base.Portal>['container']
}

export function DialogContent({
  className, children, showCloseButton = true, closeLabel = '关闭', container, ...props
}: DialogContentProps) {
  return (
    <DialogPortal container={container}>
      <DialogOverlay />
      <Base.Content data-slot="dialog-content" className={cn('zx-dialog', className)} {...props}
        {...useFocusReturn(props)}>
        {children}
        {showCloseButton && (
          <DialogClose className={buttonVariants({ size: 'icon-sm', variant: 'ghost', className: 'zx-dialog-close' })} aria-label={closeLabel}>
            <X aria-hidden />
          </DialogClose>
        )}
      </Base.Content>
    </DialogPortal>
  )
}

export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-header" className={cn('zx-dialog-header', className)} {...props} />
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-footer" className={cn('zx-dialog-footer', className)} {...props} />
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof Base.Title>) {
  return <Base.Title data-slot="dialog-title" className={cn('zx-dialog-title', className)} {...props} />
}

export function DialogDescription({ className, ...props }: ComponentProps<typeof Base.Description>) {
  return <Base.Description data-slot="dialog-description" className={cn('zx-dialog-description', className)} {...props} />
}
