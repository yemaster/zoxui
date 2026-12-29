import { useState } from 'react'
import { Slider, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  range: { label: '选择范围', prop: 'value', initial: true, reset: true },
  min: { label: '最小值', options: [0, 10, 20], initial: 0, reset: true },
  max: { label: '最大值', options: [80, 100, 120], initial: 120, reset: true },
  step: { label: '步长', options: [1, 5, 10], initial: 5, reset: true },
  disabled: { label: '禁用', initial: false },
  orientation: {
    label: '轨道方向', initial: 'horizontal', options: ['horizontal', 'vertical'],
    names: ['水平', '垂直'], advanced: true,
  },
  inverted: { label: '反转方向', initial: false, advanced: true },
  minStepsBetweenThumbs: {
    label: '最少相隔几步', initial: 1, min: 0, max: 4, reset: true, advanced: true,
    disabledWhen: { range: [false] },
  },
} as const

export const presets = [
  { label: '单个滑块', values: { range: false } },
  { label: '每次 1 分钟', values: { step: 1, min: 10, max: 80 } },
  { label: '每次 10 分钟', values: { step: 10, min: 20, max: 100 } },
  { label: '垂直', values: { orientation: 'vertical', minStepsBetweenThumbs: 2 } },
] as const

export default function Example(p: Values<typeof controls>) {
  const isRange = p.range
  const [value, setValue] = useState(() => isRange ? [30, 70] : [50])

  return (
    <Stack width="full" maxWidth="sm" align="center" gap={4}>
      <Stack width="full" direction="row" justify="between">
        <Text size="sm" weight="medium">片长</Text>
        <Text size="sm" tone="muted">{value.join(' – ')} 分钟</Text>
      </Stack>
      <Slider
        value={value}
        onValueChange={setValue}
        thumbLabels={isRange ? ['最短片长（分钟）', '最长片长（分钟）'] : ['片长（分钟）']}
        min={p.min}
        max={p.max}
        step={p.step}
        minStepsBetweenThumbs={p.minStepsBetweenThumbs}
        orientation={p.orientation}
        inverted={p.inverted}
        disabled={p.disabled}
      />
    </Stack>
  )
}
