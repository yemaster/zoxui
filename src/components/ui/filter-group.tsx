'use client'

import { useImperativeHandle, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import { RadioGroup } from 'radix-ui'
import { cn } from '../../lib/utils.js'
import { enableIndicatorDrag } from '../foundations/indicator-drag.js'
import { trackSelection } from '../foundations/selection.js'
import { Stack } from '../foundations/index.js'
import { buttonVariants } from './button.js'

export interface FilterOption {
  value: string
  label: string
  icon?: ReactNode
  count?: number
  disabled?: boolean
}

export type FilterGroupProps = Omit<ComponentProps<typeof RadioGroup.Root>, 'asChild' | 'children' | 'draggable'> & {
  draggable?: boolean
  options: readonly FilterOption[]
  size?: 'sm' | 'default'
}

export function FilterGroup({
  options, size = 'sm', orientation = 'horizontal', className, draggable = true, disabled, ref, ...props
}: FilterGroupProps) {
  const list = useRef<HTMLDivElement>(null)
  const slide = draggable && !disabled
  useImperativeHandle(ref, () => list.current!, [])
  useLayoutEffect(() => {
    if (list.current) {
      return trackSelection(list.current, '[role="radio"]', '[aria-checked="true"]', { gesture: slide ? enableIndicatorDrag : undefined })
    }
  }, [slide])
  const itemClass = buttonVariants({ variant: 'ghost', size })
  const horizontal = orientation === 'horizontal'

  return (
    <RadioGroup.Root asChild ref={list} disabled={disabled} orientation={orientation} aria-label="筛选条件" {...props}>
      <Stack
        data-slot="filter-group"
        data-slide={slide || undefined}
        className={cn('zx-filter-group zx-strip', className)}
        gap={1}
        direction={horizontal ? 'row' : 'column'}
        align={horizontal ? 'start' : 'stretch'}
        wrap={horizontal}
      >
        {options.map(({ value, label, icon, count, disabled }) => (
          <RadioGroup.Item
            key={value}
            data-slot="filter-option"
            className={itemClass}
            value={value}
            disabled={disabled}
          >
            {icon}
            {label}
            {count != null && <span>{count}</span>}
          </RadioGroup.Item>
        ))}
      </Stack>
    </RadioGroup.Root>
  )
}
