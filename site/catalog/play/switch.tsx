import { Label, Switch } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  size: { label: '尺寸', options: ['sm', 'default', 'lg'], names: ['小', '中', '大'], initial: 'default' },
  label: { label: '文字', prop: 'Label.children', initial: '自动保存', required: true },
  defaultChecked: { label: '默认开启', initial: true, reset: true },
  disabled: { label: '禁用', initial: false },
  labelFirst: { label: '文字在前', prop: 'Label.children', initial: false },
  name: { label: '字段名称', initial: 'autosave', required: true, advanced: true },
  value: { label: '开启后提交的值', initial: 'on', advanced: true },
} as const

export const presets = [
  { label: '紧凑', values: { size: 'sm', defaultChecked: false, label: '自动调节亮度' } },
  { label: '大号', values: { size: 'lg', label: '共享位置' } },
  { label: '锁定', values: { disabled: true, label: '自动备份' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const labelFirst = p.labelFirst
  const label = p.label
  return (
    <Label>
      {labelFirst && label}
      <Switch
        size={p.size}
        name={p.name}
        value={p.value}
        defaultChecked={p.defaultChecked}
        disabled={p.disabled}
      />
      {!labelFirst && label}
    </Label>
  )
}
