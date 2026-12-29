import { useId } from 'react'
import { FileText, ListChecks, Presentation, Sheet } from 'lucide-react'
import { Label, SearchList, Stack } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  size: { label: '尺寸', options: ['sm', 'default', 'lg'], names: ['小', '中', '大'], initial: 'default' },
  variant: { label: '外观', options: ['filled', 'plain'], names: ['填充', '透明'], initial: 'filled' },
  placeholder: { label: '占位文字', initial: '输入标题或团队名称' },
  limit: { label: '最多显示条数', prop: 'SearchList.limit', initial: 4, min: 1, max: 8 },
  highlightFirst: { label: '高亮首项', prop: 'SearchList.highlightFirst', initial: false },
  loading: { label: '加载中', prop: 'SearchList.loading', initial: false },
  clearable: { label: '允许清空', initial: true, disabledWhen: { readOnly: [true] } },
  disabled: { label: '禁用', initial: false },
  defaultValue: { label: '初始内容', initial: '', advanced: true, reset: true },
  readOnly: { label: '只读', initial: false, advanced: true, disabledWhen: { disabled: [true] } },
  required: { label: '必填', initial: false, advanced: true, disabledWhen: { readOnly: [true], disabled: [true] } },
  searchLabel: { label: '搜索按钮名称', initial: '搜索', required: true, advanced: true },
  clearLabel: { label: '清空按钮名称', initial: '清空搜索', required: true, advanced: true },
} as const

export const presets = [
  { label: '紧凑', values: { size: 'sm', variant: 'plain', limit: 3 } },
  { label: '可清空', values: { defaultValue: '周报', highlightFirst: true } },
  { label: '只读', values: { defaultValue: '预算', readOnly: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const id = useId()
  const readOnly = p.readOnly
  const disabled = p.disabled
  const required = p.required

  return (
    <Stack width="full" maxWidth="sm" gap={2}>
      <Label htmlFor={id}>查找文档{required && !readOnly && !disabled && '（必填）'}</Label>
      <SearchList
        id={id}
        items={documents}
        limit={p.limit}
        highlightFirst={p.highlightFirst}
        loading={p.loading}
        size={p.size}
        variant={p.variant}
        placeholder={p.placeholder}
        defaultValue={p.defaultValue}
        clearable={p.clearable}
        disabled={disabled}
        readOnly={readOnly}
        required={required && !readOnly && !disabled}
        searchLabel={p.searchLabel}
        clearLabel={p.clearLabel}
      />
    </Stack>
  )
}

const documents = [
  { label: '设计周报', description: '设计组', icon: FileText },
  { label: '产品周报', description: '产品组', icon: FileText },
  { label: '年度预算', description: '财务部', icon: Sheet },
  { label: '春季发布会', description: '市场部', icon: Presentation },
  { label: '图标规范', description: '设计组', icon: FileText },
  { label: '用户访谈记录', description: '产品组', icon: FileText },
  { label: '上线清单', description: '研发部', icon: ListChecks },
  { label: '差旅报销明细', description: '财务部', icon: Sheet },
]
