import { memo, type ComponentProps } from 'react'
import { withClass } from '../../lib/utils.js'

export type FieldAppearance = {
  size?: 'sm' | 'default' | 'lg'
  variant?: 'filled' | 'plain'
}

export type InputProps = Omit<ComponentProps<'input'>, 'size'> & {
  /** A number retains the native HTML size attribute. */
  size?: FieldAppearance['size'] | number
  variant?: FieldAppearance['variant']
}

export const Input = /* @__PURE__ */ memo(function Input({ className, size, variant, ...props }: InputProps) {
  const native = typeof size === 'number'
  return (
    <input data-slot="input" data-size={native ? undefined : size} data-variant={variant}
      size={native ? size : undefined} className={withClass('zx-field zx-input', className)} {...props} />
  )
})
