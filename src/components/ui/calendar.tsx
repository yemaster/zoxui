'use client'

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'
import { DayPicker, type ChevronProps, type DayPickerProps } from 'react-day-picker'
import { zhCN } from 'react-day-picker/locale/zh-CN'
import { cn } from '../../lib/utils.js'
import { buttonVariants } from './button.js'

const iconButton = buttonVariants({ variant: 'ghost', size: 'icon-sm' })
const navigation = { button_previous: 'rdp-button_previous ' + iconButton, button_next: 'rdp-button_next ' + iconButton }
const modifiersClassNames = { marked: 'zx-marked' }
const arrows = { left: ChevronLeft, right: ChevronRight, down: ChevronDown, up: ChevronUp }

function CalendarChevron({ orientation = 'down', className, size = 16 }: ChevronProps) {
  const Icon = arrows[orientation]
  return <Icon size={size} className={className} aria-hidden />
}

export type CalendarProps = DayPickerProps

export function Calendar({ className, classNames, components, ...props }: CalendarProps) {
  return (
    <DayPicker
      data-slot="calendar"
      className={cn('zx-calendar', className)}
      animate
      showOutsideDays
      locale={zhCN}
      modifiersClassNames={modifiersClassNames}
      classNames={classNames ? { ...navigation, ...classNames } : navigation}
      components={{ Chevron: CalendarChevron, ...components }}
      {...props}
    />
  )
}
