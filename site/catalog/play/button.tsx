import { useState } from 'react'
import { Check, Star } from 'lucide-react'
import { Button } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  variant: { label: '外观', options: ['default', 'secondary', 'outline', 'ghost', 'link', 'destructive'], initial: 'default' },
  size: { label: '尺寸', options: ['sm', 'default', 'lg', 'icon-sm', 'icon', 'icon-lg'], initial: 'default' },
  label: { label: '文字', prop: 'children', initial: '收藏', required: true },
  icon: {
    label: '显示图标', prop: 'children', initial: true,
    disabledWhen: { size: ['icon-sm', 'icon', 'icon-lg'], loading: [true] },
  },
  loading: { label: '加载中', initial: false },
  savedLabel: {label: '选中后文字', prop: 'children', initial: '已收藏', required: true, advanced: true },
  initial: { label: '初始选中', prop: 'aria-pressed', initial: false, reset: true, advanced: true },
  disabled: { label: '禁用', initial: false },
} as const

export const presets = [
  { label: '次要操作', values: { variant: 'secondary', icon: false } },
  { label: '纯图标', values: { variant: 'outline', size: 'icon' } },
  { label: '加载中', values: { loading: true, label: '保存中', icon: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  const size = p.size
  const loading = p.loading
  const showIcon = p.icon
  const [saved, setSaved] = useState(p.initial)
  const iconOnly = size.startsWith('icon')
  const label = saved ? p.savedLabel : p.label

  return (
    <Button
      variant={p.variant}
      size={size}
      loading={loading}
      disabled={p.disabled}
      aria-pressed={saved}
      aria-label={iconOnly ? label : undefined}
      onClick={() => setSaved(!saved)}
    >
      {!loading && (iconOnly || showIcon) && (
        saved ? <Check aria-hidden /> : <Star aria-hidden />
      )}
      {!iconOnly && label}
    </Button>
  )
}
