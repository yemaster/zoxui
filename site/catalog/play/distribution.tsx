import { useMemo } from 'react'
import { Distribution } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  passed: { label: '通过', prop: 'DistributionSegment.value', initial: 72, min: 0, max: 100, step: 1 },
  pending: { label: '待评测', prop: 'DistributionSegment.value', initial: 8, min: 0, max: 100, step: 1 },
  failed: { label: '未通过', prop: 'DistributionSegment.value', initial: 20, min: 0, max: 100, step: 1 },
  showLegend: { label: '显示图例', initial: true },
  tone: {
    label: '通过颜色', prop: 'DistributionSegment.tone', initial: 'success',
    options: ['success', 'primary', 'muted'], names: ['成功', '主题', '中性'], advanced: true,
  },
  label: { label: '读屏名称', initial: '评测结果', required: true, advanced: true },
  emptyText: { label: '空数据提示', initial: '还没有提交记录', required: true, advanced: true },
} as const

export const presets = [
  { label: '紧凑', values: { showLegend: false } },
  { label: '全部通过', values: { passed: 36, pending: 0, failed: 0 } },
  { label: '空数据', values: { passed: 0, pending: 0, failed: 0 } },
] as const

export default function Example(p: Values<typeof controls>) {
  const passed = p.passed
  const pending = p.pending
  const failed = p.failed
  const tone = p.tone
  const segments = useMemo(() => [
    { label: '通过', value: passed, tone },
    { label: '待评测', value: pending, tone: 'warning' },
    { label: '未通过', value: failed, tone: 'destructive' },
  ] as const, [passed, pending, failed, tone])

  return (
    <Distribution
      segments={segments}
      label={p.label}
      showLegend={p.showLegend}
      emptyText={p.emptyText}
    />
  )
}
