import { Calendar, Stack } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  mode: {
    label: '选择模式', options: ['single', 'multiple', 'range'],
    names: ['单选', '多选', '范围'], initial: 'single', reset: true,
  },
  weekStartsOn: {
    label: '每周起始日', options: [1, 2, 3, 4, 5, 6, 0],
    names: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'], initial: 1,
  },
  weekends: { label: '禁用周末', prop: 'disabled', initial: false, reset: true },
  showOutsideDays: { label: '显示相邻月份日期', initial: true },
  animate: { label: '切换动效', initial: true },
  captionLayout: {
    label: '年月选择', options: ['label', 'dropdown', 'dropdown-months', 'dropdown-years'],
    names: ['标题', '年月下拉', '月份下拉', '年份下拉'], initial: 'label', advanced: true,
  },
  marked: { label: '标记周三', prop: 'modifiers', initial: false, advanced: true },
  fixedWeeks: { label: '固定六周', initial: false, advanced: true },
} as const

export const presets = [
  { label: '出行日期', values: { mode: 'range' } },
  { label: '多个工作日', values: { mode: 'multiple', weekends: true } },
  { label: '隐藏相邻月份的日期', values: { showOutsideDays: false, captionLayout: 'dropdown-months', fixedWeeks: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const disableWeekends = p.weekends
  const marked = p.marked
  return (
    <Stack width="full" maxWidth="sm">
      <Calendar
        mode={p.mode}
        required={false}
        weekStartsOn={p.weekStartsOn}
        disabled={disableWeekends ? { dayOfWeek: [0, 6] } : undefined}
        showOutsideDays={p.showOutsideDays}
        animate={p.animate}
        captionLayout={p.captionLayout}
        fixedWeeks={p.fixedWeeks}
        modifiers={marked ? { marked: { dayOfWeek: 3 } } : undefined}
      />
    </Stack>
  )
}
