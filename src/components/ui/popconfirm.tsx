'use client'

import { useId, type ComponentProps, type MouseEventHandler, type ReactElement, type ReactNode } from 'react'
import { Stack } from '../foundations/index.js'
import { Button } from './button.js'
import {
  Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger,
  type PopoverContentProps,
} from './popover.js'

export type PopconfirmProps = ComponentProps<typeof Popover> &
  Pick<PopoverContentProps, 'side' | 'align' | 'sideOffset' | 'container'> & {
    children: ReactElement
    title: ReactNode
    description?: ReactNode
    confirmText?: string
    cancelText?: string
    variant?: 'default' | 'destructive'
    loading?: boolean
    onConfirm: MouseEventHandler<HTMLButtonElement>
    onCancel?: MouseEventHandler<HTMLButtonElement>
  }

export function Popconfirm({
  children, title, description, confirmText = '确认', cancelText = '取消', variant = 'default',
  loading, onConfirm, onCancel, side = 'top', align, sideOffset = 6, container, ...props
}: PopconfirmProps) {
  const id = useId()
  const descriptionId = description || description === 0 ? id + '-description' : undefined
  return (
    <Popover {...props}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent data-slot="popconfirm" side={side} align={align} sideOffset={sideOffset}
        container={container} aria-labelledby={id} aria-describedby={descriptionId}>
        <Stack gap={4}>
          <PopoverHeader>
            <PopoverTitle id={id}>{title}</PopoverTitle>
            {descriptionId && <PopoverDescription id={descriptionId}>{description}</PopoverDescription>}
          </PopoverHeader>
          <Stack direction="row" justify="end" gap={2} wrap>
            <PopoverClose asChild onClick={onCancel}>
              <Button size="sm" variant="secondary">{cancelText}</Button>
            </PopoverClose>
            <PopoverClose asChild onClick={onConfirm}>
              <Button size="sm" variant={variant} loading={loading}>{confirmText}</Button>
            </PopoverClose>
          </Stack>
        </Stack>
      </PopoverContent>
    </Popover>
  )
}
