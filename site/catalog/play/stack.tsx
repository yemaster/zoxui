import { Badge, Stack } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  direction: { label: '方向', options: ['row', 'column'], initial: 'row' },
  gap: { label: '间距', options: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16], initial: 3 },
  align: { label: '交叉轴', options: ['start', 'center', 'end', 'stretch'], initial: 'center' },
  justify: { label: '主轴', options: ['start', 'center', 'end', 'between'], initial: 'center' },
  wrap: { label: '允许换行', initial: true },
  full: { label: '占满宽度', prop: 'width', initial: true, advanced: true },
  maxWidth: {
    label: '宽度上限', options: ['xs', 'sm', 'md', 'lg', 'xl'], initial: 'md', advanced: true,
    names: ['240px', '320px', '448px', '640px', '880px'],
  },
} as const

export const presets = [
  { label: '两端对齐', values: { justify: 'between', gap: 2 } },
  { label: '纵向排列', values: { direction: 'column', align: 'start', gap: 4 } },
] as const

export default function Example(p: Values<typeof controls>) {
  const full = p.full
  return (
    <Stack
      width={full ? 'full' : undefined}
      maxWidth={p.maxWidth}
      direction={p.direction}
      gap={p.gap}
      align={p.align}
      justify={p.justify}
      wrap={p.wrap}
    >
      <Badge>分镜</Badge>
      <Badge variant="secondary">原画</Badge>
      <Badge variant="success">配音</Badge>
    </Stack>
  )
}
