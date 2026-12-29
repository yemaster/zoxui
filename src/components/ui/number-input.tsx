'use client'

import { memo, useImperativeHandle, useRef } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Stack } from '../foundations/index.js'
import { Button } from './button.js'
import { Input, type InputProps } from './input.js'

export type NumberInputProps = Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'step'> & {
  value?: number | null
  defaultValue?: number
  step?: number | 'any'
  onValueChange?: (value: number | null) => void
  controls?: boolean
  decreaseLabel?: string
  increaseLabel?: string
}

export const NumberInput = /* @__PURE__ */ memo(function NumberInput({
  ref, value, onChange, onValueChange, step, size, disabled, readOnly, controls = true,
  decreaseLabel = '减少', increaseLabel = '增加', ...props
}: NumberInputProps) {
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])

  const showControls = controls && !readOnly && step !== 'any'
  const field = (
    <Input
      {...props}
      ref={input}
      data-slot="number-input"
      type="number"
      value={value === null ? '' : value}
      size={size}
      step={step}
      disabled={disabled}
      readOnly={readOnly}
      onChange={event => {
        const next = event.currentTarget.valueAsNumber
        onChange?.(event)
        onValueChange?.(Number.isNaN(next) ? null : next)
      }}
    />
  )

  function adjust(direction: 'stepUp' | 'stepDown') {
    const node = input.current!
    const previous = node.value
    // Use the browser's step base, decimal rounding and boundary checks.
    node[direction]()
    if (node.value !== previous) node.dispatchEvent(new Event('input', { bubbles: true }))
  }

  const buttonSize = size === 'sm' ? 'icon-sm' : size === 'lg' ? 'icon-lg' : 'icon'
  return (
    <Stack direction="row" width="full" align="center" gap={1}>
      {showControls && <Button variant="ghost" size={buttonSize} disabled={disabled} aria-label={decreaseLabel}
        aria-controls={props.id} onClick={() => adjust('stepDown')}>
        <Minus aria-hidden />
      </Button>}
      {field}
      {showControls && <Button variant="ghost" size={buttonSize} disabled={disabled} aria-label={increaseLabel}
        aria-controls={props.id} onClick={() => adjust('stepUp')}>
        <Plus aria-hidden />
      </Button>}
    </Stack>
  )
})
