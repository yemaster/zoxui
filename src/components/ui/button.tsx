import type { ComponentProps, SyntheticEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Slot } from 'radix-ui'
import { cn, withClass, type ClassValue } from '../../lib/utils.js'

const buttonStyles = {
  default: 'zx-button zx-button-primary', secondary: 'zx-button zx-button-secondary', outline: 'zx-button zx-button-outline',
  destructive: 'zx-button zx-button-destructive', ghost: 'zx-button zx-button-ghost', link: 'zx-button zx-button-link',
}

const buttonSizes = {
  default: '', sm: 'zx-button-sm', lg: 'zx-button-lg', icon: 'zx-button-icon',
  'icon-sm': 'zx-button-icon zx-button-sm', 'icon-lg': 'zx-button-icon zx-button-lg',
}

type ButtonAppearance = {
  variant?: keyof typeof buttonStyles | null
  size?: keyof typeof buttonSizes | null
}

function buttonClass(variant: ButtonAppearance['variant'] = 'default', size: ButtonAppearance['size'] = 'default') {
  const base = variant ? buttonStyles[variant] : 'zx-button'
  return size && size !== 'default' ? withClass(base, buttonSizes[size]) : base
}

export function buttonVariants({
  variant, size, class: extra, className,
}: ButtonAppearance & { class?: ClassValue; className?: ClassValue } = {}) {
  return cn(buttonClass(variant, size), extra, className)
}

export type ButtonProps = ComponentProps<'button'> & ButtonAppearance & {
  asChild?: boolean
  loading?: boolean
}

function blockActivation(event: SyntheticEvent) {
  event.preventDefault()
  event.stopPropagation()
}

export function Button({
  asChild, variant, size, loading, disabled, className, type, children, ...props
}: ButtonProps) {
  const inactive = disabled || loading
  const classes = withClass(buttonClass(variant, size), className)
  const spinner = loading && <LoaderCircle className="zx-spinner" aria-hidden />
  if (!asChild) {
    return (
      <button type={type ?? 'button'} disabled={inactive} data-slot="button" data-variant={variant}
        data-size={size} aria-busy={loading || undefined} className={classes} {...props}>
        {spinner}
        {children}
      </button>
    )
  }
  // Native disabled semantics don't apply when the slotted child is a link.
  const guard = inactive ? { 'aria-disabled': true, tabIndex: -1, onClickCapture: blockActivation } : undefined
  return (
    <Slot.Root data-slot="button" data-variant={variant} data-size={size} aria-busy={loading || undefined}
      className={classes} {...props} {...guard}>
      {spinner}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Slot.Root>
  )
}
