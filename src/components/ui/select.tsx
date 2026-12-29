'use client'

import type { ComponentProps } from 'react'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import { Select as Base } from 'radix-ui'
import type { FieldAppearance } from './input.js'
import { withClass } from '../../lib/utils.js'

export const Select = Base.Root
export const SelectGroup = Base.Group

export function SelectValue(props: ComponentProps<typeof Base.Value>) {
  return <Base.Value data-slot="select-value" {...props} />
}

export type SelectTriggerProps = ComponentProps<typeof Base.Trigger> & FieldAppearance

export function SelectTrigger({ className, children, size, variant, ...props }: SelectTriggerProps) {
  return (
    <Base.Trigger
      data-slot="select-trigger"
      data-size={size}
      data-variant={variant}
      className={withClass('zx-field zx-select-trigger', className)}
      {...props}
    >
      {children}
      <Base.Icon asChild><ChevronDown size={16} aria-hidden /></Base.Icon>
    </Base.Trigger>
  )
}

export type SelectContentProps = ComponentProps<typeof Base.Content> & {
  container?: ComponentProps<typeof Base.Portal>['container']
}

export function SelectContent({ className, children, container, position = 'popper', ...props }: SelectContentProps) {
  return (
    <Base.Portal container={container}>
      <Base.Content
        data-slot="select-content"
        data-position={position}
        position={position}
        className={withClass('zx-floating zx-select', className)}
        sideOffset={6}
        collisionPadding={12}
        {...props}
      >
        <SelectScrollUpButton />
        <Base.Viewport className="zx-select-viewport">{children}</Base.Viewport>
        <SelectScrollDownButton />
      </Base.Content>
    </Base.Portal>
  )
}

export function SelectItem({ className, children, ...props }: ComponentProps<typeof Base.Item>) {
  return (
    <Base.Item data-slot="select-item" className={withClass('zx-menu-item zx-select-item', className)} {...props}>
      <Base.ItemText>{children}</Base.ItemText>
      <Base.ItemIndicator className="zx-select-indicator"><Check size={16} aria-hidden /></Base.ItemIndicator>
    </Base.Item>
  )
}

export function SelectLabel({ className, ...props }: ComponentProps<typeof Base.Label>) {
  return <Base.Label data-slot="select-label" className={withClass('zx-menu-label', className)} {...props} />
}

export function SelectSeparator({ className, ...props }: ComponentProps<typeof Base.Separator>) {
  return <Base.Separator data-slot="select-separator" className={withClass('zx-menu-separator', className)} {...props} />
}

export function SelectScrollUpButton({ className, children, ...props }: ComponentProps<typeof Base.ScrollUpButton>) {
  return (
    <Base.ScrollUpButton data-slot="select-scroll-up-button" className={withClass('zx-select-scroll', className)} {...props}>
      {children ?? <ChevronUp size={16} aria-hidden />}
    </Base.ScrollUpButton>
  )
}

export function SelectScrollDownButton({ className, children, ...props }: ComponentProps<typeof Base.ScrollDownButton>) {
  return (
    <Base.ScrollDownButton data-slot="select-scroll-down-button" className={withClass('zx-select-scroll', className)} {...props}>
      {children ?? <ChevronDown size={16} aria-hidden />}
    </Base.ScrollDownButton>
  )
}
