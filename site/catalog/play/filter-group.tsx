import { Archive, Files, Star } from 'lucide-react'
import { FilterGroup } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  defaultValue: {
    label: '初始筛选', initial: 'all', reset: true,
    options: ['all', 'starred', 'archive'], names: ['全部', '星标', '归档'],
  },
  size: { label: '尺寸', initial: 'sm', options: ['sm', 'default'], names: ['紧凑', '默认'] },
  orientation: {
    label: '排列方向', initial: 'horizontal',
    options: ['horizontal', 'vertical'], names: ['横向', '纵向'],
  },
  draggable: { label: '拖动切换', initial: true, disabledWhen: { disabled: [true] } },
  disabled: { label: '禁用', initial: false },
  loop: { label: '循环导航', initial: true, advanced: true },
  dir: { label: '阅读方向', initial: 'ltr', options: ['ltr', 'rtl'], names: ['从左到右', '从右到左'], advanced: true },
  label: { label: '筛选组名称', prop: 'aria-label', initial: '文件分类', required: true, advanced: true },
} as const

export const presets = [
  { label: '星标', values: { defaultValue: 'starred', size: 'default' } },
  { label: '纵向', values: { orientation: 'vertical', loop: false } },
  { label: '禁用', values: { disabled: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  return (
    <FilterGroup
      options={options}
      aria-label={p.label}
      defaultValue={p.defaultValue}
      size={p.size}
      orientation={p.orientation}
      draggable={p.draggable}
      disabled={p.disabled}
      loop={p.loop}
      dir={p.dir}
    />
  )
}

const options = [
  { value: 'all', label: '全部', count: 24, icon: <Files aria-hidden /> },
  { value: 'starred', label: '星标', count: 6, icon: <Star aria-hidden /> },
  { value: 'archive', label: '归档', count: 2, icon: <Archive aria-hidden /> },
]
