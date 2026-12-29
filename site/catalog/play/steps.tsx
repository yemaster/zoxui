import { useState } from 'react'
import { Steps } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  current: { label: '初始位置', initial: 1, min: 0, max: 3, reset: true },
  status: { label: '当前状态', initial: 'active', options: ['active', 'error'], names: ['进行中', '出错'] },
  orientation: {
    label: '排列方向', initial: 'horizontal', options: ['horizontal', 'vertical'], names: ['横向', '纵向'],
  },
  clickable: { label: '点击切换', prop: 'onStepChange', initial: false },
  disabled: { label: '禁用导出', prop: 'StepItem.disabled', initial: false, disabledWhen: { clickable: [false] } },
  label: { label: '列表名称', prop: 'aria-label', initial: '照片处理进度', required: true, advanced: true },
} as const

export const presets = [
  { label: '点击切换', values: { clickable: true } },
  { label: '纵向', values: { orientation: 'vertical', current: 2 } },
  { label: '出错', values: { status: 'error', current: 2 } },
  { label: '完成', values: { current: 3 } },
] as const

export default function Example(p: Values<typeof controls>) {
  const [current, setCurrent] = useState<number>(p.current)
  const clickable = p.clickable
  return (
    <Steps
      items={['选图', '裁剪', { label: '导出', disabled: p.disabled }]}
      current={current}
      status={p.status}
      orientation={p.orientation}
      aria-label={p.label}
      onStepChange={clickable ? setCurrent : undefined}
    />
  )
}
