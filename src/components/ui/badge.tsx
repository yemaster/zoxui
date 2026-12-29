import type { ComponentProps } from 'react'
import { Slot } from 'radix-ui'
import { cn, withClass, type ClassValue } from '../../lib/utils.js'

const badgeStyles = {
  default: 'zx-badge zx-badge-primary', secondary: 'zx-badge zx-badge-secondary', outline: 'zx-badge zx-badge-outline',
  success: 'zx-badge zx-badge-success', warning: 'zx-badge zx-badge-warning', destructive: 'zx-badge zx-badge-destructive',
}

type BadgeAppearance = { variant?: keyof typeof badgeStyles | null }

function badgeClass(variant: BadgeAppearance['variant'] = 'default') {
  return variant ? badgeStyles[variant] : 'zx-badge'
}

export function badgeVariants({
  variant, class: extra, className,
}: BadgeAppearance & { class?: ClassValue; className?: ClassValue } = {}) {
  return cn(badgeClass(variant), extra, className)
}

export type BadgeProps = ComponentProps<'span'> & BadgeAppearance & { asChild?: boolean }

export function Badge({ asChild, className, variant, ...props }: BadgeProps) {
  const Component = asChild ? Slot.Root : 'span'
  return (
    <Component
      data-slot="badge"
      data-variant={variant}
      className={withClass(badgeClass(variant), className)}
      {...props}
    />
  )
}
