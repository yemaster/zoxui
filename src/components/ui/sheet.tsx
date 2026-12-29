'use client'

import type { ComponentProps } from 'react'
import { X } from 'lucide-react'
import { Dialog as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'
import { FocusTrigger, useFocusReturn, withFocusReturn } from './return-focus.js'
import { buttonVariants } from './button.js'
import type { DialogContentProps } from './dialog.js'

export const Sheet = /* @__PURE__ */ withFocusReturn(Base.Root)
export const SheetPortal = Base.Portal

export function SheetTrigger(props: ComponentProps<typeof Base.Trigger>) {
  return <FocusTrigger><Base.Trigger data-slot="sheet-trigger" {...props} /></FocusTrigger>
}

export function SheetClose(props: ComponentProps<typeof Base.Close>) {
  return <Base.Close data-slot="sheet-close" {...props} />
}

export function SheetOverlay({ className, ...props }: ComponentProps<typeof Base.Overlay>) {
  return <Base.Overlay data-slot="sheet-overlay" className={cn('zx-overlay', className)} {...props} />
}

export type SheetContentProps = DialogContentProps & { side?: 'top' | 'right' | 'bottom' | 'left' }

export function SheetContent({
  className, children, side = 'right', showCloseButton = true, closeLabel = '关闭', container, ...props
}: SheetContentProps) {
  return (
    <SheetPortal container={container}>
      <SheetOverlay style={{ animationDuration: 'var(--duration-normal)' }} />
      <Base.Content data-slot="sheet-content" data-side={side} className={cn('zx-sheet', className)} {...props}
        {...useFocusReturn(props)}>
        {children}
        {showCloseButton && (
          <SheetClose className={buttonVariants({ size: 'icon-sm', variant: 'ghost', className: 'zx-dialog-close' })} aria-label={closeLabel}>
            <X aria-hidden />
          </SheetClose>
        )}
      </Base.Content>
    </SheetPortal>
  )
}

export function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sheet-header" className={cn('zx-dialog-header', className)} {...props} />
}

export function SheetFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sheet-footer" className={cn('zx-dialog-footer', className)} {...props} />
}

export function SheetTitle({ className, ...props }: ComponentProps<typeof Base.Title>) {
  return <Base.Title data-slot="sheet-title" className={cn('zx-dialog-title', className)} {...props} />
}

export function SheetDescription({ className, ...props }: ComponentProps<typeof Base.Description>) {
  return <Base.Description data-slot="sheet-description" className={cn('zx-dialog-description', className)} {...props} />
}
