import { Progress, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  value: { label: '当前值', min: 0, max: 100, step: 1, initial: 60, disabledWhen: { pending: [true] } },
  max: { label: '上限', options: [100, 200, 500], initial: 100 },
  pending: { label: '进度未知', prop: 'value', initial: false },
  task: { label: '任务名称', prop: 'aria-label', initial: '导入字幕', required: true, advanced: true },
  count: {
    label: '按数量显示', prop: 'getValueLabel', initial: false, disabledWhen: { pending: [true] },
    advanced: true,
  },
} as const

export const presets = [
  { label: '刚开始', values: { value: 5 } },
  { label: '已完成', values: { value: 100 } },
  { label: '进度未知', values: { pending: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const pending = p.pending
  const count = p.count
  const task = p.task
  const value = p.value
  const max = p.max
  const progress = count ? value + ' / ' + max : Math.round(value / max * 100) + '%'
  return (
    <Stack width="full" maxWidth="sm">
      <Text size="sm">{task} · {pending ? '正在准备' : progress}</Text>
      <Progress value={pending ? null : value} max={max} aria-label={task}
        getValueLabel={count ? () => progress : undefined} />
    </Stack>
  )
}
