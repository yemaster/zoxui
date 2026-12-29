'use client'

import type { ComponentProps } from 'react'
import { Toolbar as Base } from 'radix-ui'
import { withClass } from '../../lib/utils.js'
import { buttonVariants, type ButtonProps } from './button.js'
import { useMaterial, type MaterialProps } from './material.js'

export type { MaterialProps } from './material.js'

export type ToolbarProps = ComponentProps<typeof Base.Root> & MaterialProps & {
  variant?: 'default' | 'glass' | 'liquid' | 'plain'
}

export function Toolbar(props: ToolbarProps) {
  const { rest, variant, ink, className, style, ref } = useMaterial(props)
  return (
    <Base.Root ref={ref} data-slot="toolbar" className={withClass('zx-toolbar', className)}
      data-variant={variant ?? 'default'} data-zx-ink={ink} style={style} {...rest} />
  )
}

export type ToolbarButtonProps = ComponentProps<typeof Base.Button> & Pick<ButtonProps, 'size' | 'variant'>

export function ToolbarButton({ size = 'icon-sm', variant = 'ghost', className, ...props }: ToolbarButtonProps) {
  return (
    <Base.Button type="button" data-slot="toolbar-button" data-size={size} data-variant={variant}
      className={buttonVariants({ size, variant, className })} {...props} />
  )
}
