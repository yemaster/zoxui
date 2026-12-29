import { useId } from 'react'
import { DatePicker, Label, Stack } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  placeholder: { label: '空值提示', initial: '选择日期', required: true },
  size: { label: '尺寸', initial: 'default', options: ['sm', 'default', 'lg'], names: ['小', '中', '大'] },
  weekends: { label: '禁用周末', prop: 'disabledDates', initial: false, reset: true },
  clearable: { label: '允许清空', initial: true },
  disabled: { label: '禁用', initial: false },
  weekStartsOn: {
    label: '每周起始日', initial: 1, options: [1, 2, 3, 4, 5, 6, 0],
    names: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'], advanced: true,
  },
  captionLayout: {
    label: '年月选择', initial: 'label', options: ['label', 'dropdown', 'dropdown-months', 'dropdown-years'],
    names: ['标题', '年月下拉', '月份下拉', '年份下拉'], advanced: true,
  },
  variant: { label: '外观', initial: 'filled', options: ['filled', 'plain'], names: ['带底色', '透明'], advanced: true },
  align: { label: '浮层对齐', initial: 'start', options: ['start', 'center', 'end'], names: ['起点', '居中', '终点'], advanced: true },
} as const

export const presets = [
  { label: '工作日', values: { weekends: true, placeholder: '选择工作日' } },
  { label: '用下拉菜单切换年月', values: { captionLayout: 'dropdown', clearable: false } },
  { label: '紧凑', values: { size: 'sm', align: 'center' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const id = useId()
  const weekends = p.weekends
  return (
    <Stack width="full" maxWidth="sm" gap={2}>
      <Label htmlFor={id}>预约日期</Label>
      <DatePicker
        id={id}
        size={p.size}
        variant={p.variant}
        placeholder={p.placeholder}
        disabledDates={weekends ? { dayOfWeek: [0, 6] } : undefined}
        clearable={p.clearable}
        disabled={p.disabled}
        weekStartsOn={p.weekStartsOn}
        captionLayout={p.captionLayout}
        align={p.align}
      />
    </Stack>
  )
}
