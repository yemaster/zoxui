import { useId } from 'react'
import {
  Label, Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue, Stack,
} from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  size: { label: '尺寸', prop: 'SelectTrigger.size', options: ['sm', 'default', 'lg'], names: ['小', '中', '大'], initial: 'default' },
  variant: { label: '外观', prop: 'SelectTrigger.variant', options: ['filled', 'plain'], names: ['填充', '透明'], initial: 'filled' },
  position: {
    label: '下拉列表位置', prop: 'SelectContent.position',
    options: ['popper', 'item-aligned'], names: ['对齐选择框', '对齐选中项'], initial: 'popper',
  },
  placeholder: { label: '占位文字', prop: 'SelectValue.placeholder', initial: '选择频率', reset: true },
  defaultValue: {
    label: '初始选项', initial: '', options: ['', 'daily', 'weekly', 'monthly'],
    names: ['未选择', '每天', '每周', '每月'], reset: true, advanced: true,
  },
  side: {
    label: '方向', prop: 'SelectContent.side', initial: 'bottom', options: ['bottom', 'top', 'left', 'right'],
    names: ['下', '上', '左', '右'], advanced: true, disabledWhen: { position: ['item-aligned'] },
  },
  align: {
    label: '对齐', prop: 'SelectContent.align', initial: 'start', options: ['start', 'center', 'end'],
    names: ['起始', '居中', '末尾'], advanced: true, disabledWhen: { position: ['item-aligned'] },
  },
  sideOffset: { label: '列表间距', prop: 'SelectContent.sideOffset', initial: 6, min: 0, max: 24, step: 2, advanced: true, disabledWhen: { position: ['item-aligned'] } },
  lockDaily: { label: '禁用「每天」', prop: 'SelectItem.disabled', initial: false, advanced: true },
  invalid: { label: '错误提示', prop: 'SelectTrigger.aria-invalid', initial: false, advanced: true },
  disabled: { label: '禁用', initial: false },
} as const

export const presets = [
  { label: '紧凑', values: { size: 'sm' } },
  { label: '对齐选中项', values: { position: 'item-aligned' } },
  { label: '暂停提醒', values: { disabled: true, placeholder: '提醒已暂停' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const id = useId()

  return (
    <Stack gap={2} width="full" maxWidth="xs">
      <Label htmlFor={id}>提醒频率</Label>
      <Select name="frequency" defaultValue={p.defaultValue} disabled={p.disabled}>
        <SelectTrigger id={id} size={p.size} variant={p.variant} aria-invalid={p.invalid}>
          <SelectValue placeholder={p.placeholder} />
        </SelectTrigger>
        <SelectContent position={p.position} side={p.side} align={p.align} sideOffset={p.sideOffset}>
          <SelectItem value="daily" disabled={p.lockDaily}>每天</SelectItem>
          <SelectItem value="weekly">每周</SelectItem>
          <SelectItem value="monthly">每月</SelectItem>
        </SelectContent>
      </Select>
    </Stack>
  )
}
