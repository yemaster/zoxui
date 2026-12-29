'use client'

import type { ComponentProps } from 'react'
import { Slider as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'

export type SliderProps = ComponentProps<typeof Base.Root> & {
  /** Accessible labels for individual thumbs of a range slider. */
  thumbLabels?: string[]
}

export function Slider({
  className, value, defaultValue, thumbLabels,
  'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy,
  'aria-valuetext': valueText, ...props
}: SliderProps) {
  const count = (value ?? defaultValue)?.length ?? 1
  return (
    <Base.Root
      data-slot="slider"
      className={cn('zx-slider', className)}
      value={value}
      defaultValue={defaultValue}
      {...props}
    >
      <Base.Track data-slot="slider-track" className="zx-slider-track">
        <Base.Range data-slot="slider-range" className="zx-slider-range" />
      </Base.Track>
      {Array.from({ length: count }, (_, index) => (
        <Base.Thumb
          data-slot="slider-thumb"
          className="zx-slider-thumb"
          key={index}
          aria-label={thumbLabels?.[index] ?? (count > 1 && label ? `${label} ${index + 1}` : label)}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-valuetext={valueText}
        />
      ))}
    </Base.Root>
  )
}
