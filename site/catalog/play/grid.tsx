import { Card, CardContent, Grid, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  minWidth: { label: '最小列宽', options: ['xs', 'sm', 'md', 'lg'], names: ['xs · 160px', 'sm · 240px', 'md · 320px', 'lg · 448px'], initial: 'xs' },
  gap: { label: '间距', options: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16], initial: 3 },
  estimatedItemHeight: { label: '预估高度', options: [0, 64, 96, 144], names: ['关闭', '64 px', '96 px', '144 px'], initial: 0, advanced: true },
  count: { label: '项目数', prop: 'children', min: 1, max: 24, step: 1, initial: 4 },
  prefix: { label: '项目名称', prop: 'children', initial: '分镜', required: true, advanced: true },
} as const

export const presets = [
  { label: '紧凑', values: { count: 6, gap: 2 } },
  { label: '宽列', values: { minWidth: 'md', gap: 5, count: 2 } },
  { label: '长列表', values: { estimatedItemHeight: 64, count: 12 } },
] as const

export default function Example(p: Values<typeof controls>) {
  const prefix = p.prefix
  return (
    <Grid minWidth={p.minWidth} gap={p.gap} estimatedItemHeight={p.estimatedItemHeight}>
      {Array.from({ length: p.count }, (_, index) => (
        <Card key={index}>
          <CardContent><Text weight="medium">{prefix} {index + 1}</Text></CardContent>
        </Card>
      ))}
    </Grid>
  )
}
