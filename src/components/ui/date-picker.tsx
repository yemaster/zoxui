'use client'

import { memo, useEffect, useRef, useState, type ComponentProps } from 'react'
import { ChevronDown } from 'lucide-react'
import { withClass } from '../../lib/utils.js'
import { Button } from './button.js'
import { Calendar, type CalendarProps } from './calendar.js'
import type { FieldAppearance } from './input.js'
import { Popover, PopoverContent, PopoverTrigger, type PopoverContentProps } from './popover.js'

type Trigger = Omit<ComponentProps<'button'>, 'type' | 'children' | 'value' | 'defaultValue' | 'onChange'>
export type DatePickerProps = Trigger & FieldAppearance &
  Pick<CalendarProps, 'weekStartsOn' | 'captionLayout' | 'startMonth' | 'endMonth' | 'defaultMonth'> &
  Pick<PopoverContentProps, 'align' | 'side' | 'container'> & {
    value?: Date | null
    defaultValue?: Date
    onValueChange?: (date: Date | null) => void
    disabledDates?: CalendarProps['disabled']
    placeholder?: string
    format?: (date: Date) => string
    clearable?: boolean
    clearLabel?: string
    calendarLabel?: string
  }

// Dates represent calendar days in the user's time zone, including on form submission.
function localDay(date: Date) {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return year + '-' + month + '-' + String(date.getDate()).padStart(2, '0')
}

function chineseDay(date: Date) {
  return date.getFullYear() + '年' + (date.getMonth() + 1) + '月' + date.getDate() + '日'
}

export const DatePicker = /* @__PURE__ */ memo(function DatePicker({
  value, defaultValue, onValueChange, placeholder = '选择日期', format = chineseDay,
  clearable = true, clearLabel = '清空', calendarLabel = '选择日期', disabled, disabledDates,
  defaultMonth, startMonth, endMonth, weekStartsOn, captionLayout, align = 'start', side, container,
  className, variant, size, name, form, ...props
}: DatePickerProps) {
  const [selected, setSelected] = useState<Date | null>(defaultValue ?? null)
  const [open, setOpen] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const controlled = value !== undefined
  const date = controlled ? value : selected

  useEffect(() => {
    const owner = field.current?.form
    if (!owner || controlled) return
    const reset = () => setSelected(defaultValue ?? null)
    owner.addEventListener('reset', reset)
    return () => owner.removeEventListener('reset', reset)
  }, [controlled, defaultValue, form, name])

  function select(day: Date | null) {
    if (!controlled) setSelected(day)
    setOpen(false)
    onValueChange?.(day)
  }

  return (
    <Popover open={!disabled && open} onOpenChange={setOpen}>
      {name && <input ref={field} type="hidden" name={name} form={form}
        value={date ? localDay(date) : ''} disabled={disabled} />}
      <PopoverTrigger
        {...props} type="button" disabled={disabled} className={withClass('zx-field zx-select-trigger', className)}
        data-slot="date-picker" data-variant={variant} data-size={size} data-placeholder={!date || undefined}
      >
        <span>{date ? format(date) : placeholder}</span>
        <ChevronDown size={16} aria-hidden />
      </PopoverTrigger>
      <PopoverContent aria-label={calendarLabel} align={align} side={side} container={container}>
        <Calendar
          mode="single" required autoFocus selected={date ?? undefined} onSelect={select}
          defaultMonth={date ?? defaultMonth} startMonth={startMonth} endMonth={endMonth}
          disabled={disabledDates} weekStartsOn={weekStartsOn} captionLayout={captionLayout}
        />
        {clearable && date && <Button variant="ghost" size="sm" onClick={() => select(null)}>{clearLabel}</Button>}
      </PopoverContent>
    </Popover>
  )
})
