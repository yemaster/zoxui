import { Check, Clock, CircleAlert } from 'lucide-react'
import { Badge } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  variant: { label: '外观', options: ['default', 'secondary', 'outline', 'success', 'warning', 'destructive'], initial: 'success' },
  text: { label: '文字', prop: 'children', initial: '已发布', required: true },
  icon: { label: '显示图标', prop: 'children', initial: true },
  symbol: {
    label: '图标', prop: 'children', options: ['check', 'clock', 'alert'], initial: 'check',
    names: ['完成', '等待', '提醒'], disabledWhen: { icon: [false] }, advanced: true,
  },
} as const

export const presets = [
  { label: '草稿', values: { variant: 'secondary', text: '草稿', icon: false } },
  { label: '待审核', values: { variant: 'warning', text: '待审核', symbol: 'clock' } },
  { label: '失败', values: { variant: 'destructive', text: '发布失败', symbol: 'alert' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const showIcon = p.icon
  const Icon = icons[p.symbol]
  return (
    <Badge variant={p.variant}>
      {showIcon && <Icon aria-hidden />}
      {p.text}
    </Badge>
  )
}

const icons = { check: Check, clock: Clock, alert: CircleAlert }
