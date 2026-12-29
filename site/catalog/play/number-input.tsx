import { useId } from 'react'
import { Label, NumberInput, Stack } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  defaultValue: { label: '初始值', initial: 4, min: 1, max: 10, reset: true },
  step: { label: '步长', initial: 1, options: [0.5, 1, 2, 5, 'any'], names: ['0.5', '1', '2', '5', '不限'] },
  min: { label: '最小值', initial: 0, min: -10, max: 0 },
  max: { label: '最大值', initial: 20, min: 10, max: 50 },
  controls: { label: '加减按钮', initial: true, disabledWhen: { readOnly: [true], step: ['any'] } },
  size: { label: '尺寸', initial: 'default', options: ['sm', 'default', 'lg'], names: ['小', '中', '大'] },
  variant: { label: '外观', initial: 'filled', options: ['filled', 'plain'], names: ['带底色', '透明'], advanced: true },
  readOnly: { label: '只读', initial: false, advanced: true },
  disabled: { label: '禁用', initial: false, advanced: true },
} as const

export const presets = [
  { label: '每次调整半小时', values: { defaultValue: 2, step: 0.5, max: 12 } },
  { label: '直接输入', values: { controls: false, step: 'any' } },
  { label: '只读', values: { readOnly: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const id = useId()
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>排练时长（小时）</Label>
      <NumberInput
        id={id}
        min={p.min}
        max={p.max}
        step={p.step}
        defaultValue={p.defaultValue}
        size={p.size}
        variant={p.variant}
        controls={p.controls}
        readOnly={p.readOnly}
        disabled={p.disabled}
      />
    </Stack>
  )
}
