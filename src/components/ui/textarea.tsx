import { memo, type ComponentProps } from 'react'
import { withClass } from '../../lib/utils.js'
import type { FieldAppearance } from './input.js'

export type TextareaProps = ComponentProps<'textarea'> & FieldAppearance & {
  resize?: 'vertical' | 'none'
}

export const Textarea = /* @__PURE__ */ memo(function Textarea({
  className, size, variant, resize, ...props
}: TextareaProps) {
  return (
    <textarea data-slot="textarea" data-size={size} data-variant={variant} data-resize={resize}
      className={withClass('zx-field zx-textarea', className)} {...props} />
  )
})
