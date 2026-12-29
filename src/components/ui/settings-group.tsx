import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { cn } from '../../lib/utils.js'
import { Label } from './label.js'

export type SettingsGroupProps = ComponentProps<'div'> & {
  variant?: 'default' | 'inset'
}

export function SettingsGroup({ variant = 'default', className, ...props }: SettingsGroupProps) {
  return (
    <div role="group" data-slot="settings-group" data-variant={variant}
      className={cn('zx-settings', className)} {...props} />
  )
}

export type SettingsRowProps = Omit<ComponentProps<typeof Label>, 'asChild' | 'children'> & {
  label: ReactNode
  children: ReactElement
}

// A native label makes the whole row activate its single nested control.
export function SettingsRow({ label, children, className, ...props }: SettingsRowProps) {
  return (
    <Label data-slot="settings-row" className={cn('zx-setting', className)} {...props}>
      <span>{label}</span>
      {children}
    </Label>
  )
}
