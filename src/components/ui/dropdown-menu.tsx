'use client'

import type { ComponentProps } from 'react'
import { Check, ChevronRight, Circle, Minus } from 'lucide-react'
import { DropdownMenu as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'
import { FocusTrigger, useFocusReturn, withFocusReturn } from './return-focus.js'

export const DropdownMenu = /* @__PURE__ */ withFocusReturn(Base.Root)
export const DropdownMenuGroup = Base.Group
export const DropdownMenuPortal = Base.Portal
export const DropdownMenuRadioGroup = Base.RadioGroup
export const DropdownMenuSub = Base.Sub

export function DropdownMenuTrigger(props: ComponentProps<typeof Base.Trigger>) {
  return <FocusTrigger><Base.Trigger data-slot="dropdown-menu-trigger" {...props} /></FocusTrigger>
}

export type DropdownMenuContentProps = ComponentProps<typeof Base.Content> & {
  container?: ComponentProps<typeof Base.Portal>['container']
}

export function DropdownMenuContent({ className, container, ...props }: DropdownMenuContentProps) {
  return (
    <DropdownMenuPortal container={container}>
      <Base.Content
        data-slot="dropdown-menu-content"
        className={cn('zx-floating zx-menu', className)}
        sideOffset={6}
        collisionPadding={12}
        {...props}
        {...useFocusReturn(props)}
      />
    </DropdownMenuPortal>
  )
}

type Inset = { inset?: boolean }
export type DropdownMenuItemProps = ComponentProps<typeof Base.Item> & Inset & {
  variant?: 'default' | 'destructive'
}

export function DropdownMenuItem({ className, inset, variant = 'default', ...props }: DropdownMenuItemProps) {
  return (
    <Base.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn('zx-menu-item', className)}
      {...props}
    />
  )
}

export function DropdownMenuLabel({ className, inset, ...props }: ComponentProps<typeof Base.Label> & Inset) {
  return (
    <Base.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn('zx-menu-label', className)}
      {...props}
    />
  )
}

export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof Base.Separator>) {
  return <Base.Separator data-slot="dropdown-menu-separator" className={cn('zx-menu-separator', className)} {...props} />
}

export function DropdownMenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="dropdown-menu-shortcut" className={cn('zx-menu-shortcut', className)} {...props} />
}

export function DropdownMenuCheckboxItem({ className, children, checked, ...props }: ComponentProps<typeof Base.CheckboxItem>) {
  return (
    <Base.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      checked={checked}
      data-inset
      className={cn('zx-menu-item', className)}
      {...props}
    >
      <Base.ItemIndicator className="zx-menu-indicator">
        {checked === 'indeterminate' ? <Minus aria-hidden size={16} /> : <Check aria-hidden size={16} />}
      </Base.ItemIndicator>
      {children}
    </Base.CheckboxItem>
  )
}

export function DropdownMenuRadioItem({ className, children, ...props }: ComponentProps<typeof Base.RadioItem>) {
  return (
    <Base.RadioItem data-slot="dropdown-menu-radio-item" data-inset className={cn('zx-menu-item', className)} {...props}>
      <Base.ItemIndicator className="zx-menu-indicator"><Circle aria-hidden size={8} fill="currentColor" /></Base.ItemIndicator>
      {children}
    </Base.RadioItem>
  )
}

export function DropdownMenuSubTrigger({ className, children, inset, ...props }: ComponentProps<typeof Base.SubTrigger> & Inset) {
  return (
    <Base.SubTrigger data-slot="dropdown-menu-sub-trigger" data-inset={inset} className={cn('zx-menu-item', className)} {...props}>
      {children}
      <ChevronRight size={16} aria-hidden className="zx-menu-next" />
    </Base.SubTrigger>
  )
}

export function DropdownMenuSubContent({ className, ...props }: ComponentProps<typeof Base.SubContent>) {
  return (
    <Base.SubContent
      data-slot="dropdown-menu-sub-content"
      className={cn('zx-floating zx-menu', className)}
      sideOffset={8}
      collisionPadding={12}
      {...props}
    />
  )
}
