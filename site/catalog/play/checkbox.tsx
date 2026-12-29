import { Checkbox, Label, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  defaultChecked: {
    label: '初始状态', options: [false, true, 'indeterminate'],
    names: ['未选', '已选', '部分'], initial: false, reset: true,
  },
  label: { label: '文字', prop: 'Label.children', initial: '同时导出附件', required: true },
  disabled: { label: '禁用', initial: false },
  required: { label: '必须勾选', initial: false, disabledWhen: { disabled: [true] } },
  name: { label: '字段名称', initial: 'attachments', required: true, advanced: true },
  value: { label: '勾选后提交的值', initial: 'yes', advanced: true },
} as const

export const presets = [
  { label: '默认选中', values: { defaultChecked: true } },
  { label: '部分选中', values: { defaultChecked: 'indeterminate', label: '全选文件' } },
  { label: '锁定', values: { defaultChecked: true, disabled: true, label: '保留原文件' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const disabled = p.disabled
  const required = p.required
  return (
    <Label>
      <Checkbox
        name={p.name}
        value={p.value}
        defaultChecked={p.defaultChecked}
        disabled={disabled}
        required={required && !disabled}
      />
      {p.label}
      {required && !disabled && <Text size="sm" tone="muted">必填</Text>}
    </Label>
  )
}
