import { useId } from 'react'
import { Input, Label, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  children: { label: '标签文字', initial: '漩涡鸣人的台词', required: true },
  defaultValue: { label: '初始内容', prop: 'Input.defaultValue', initial: '说到做到，就是我的忍道！', reset: true },
  required: {
    label: '标记必填', prop: 'Input.required', initial: false,
    disabledWhen: { disabled: [true], readOnly: [true] },
  },
  disabled: { label: '禁用输入', prop: 'Input.disabled', initial: false },
  readOnly: { label: '只读', prop: 'Input.readOnly', initial: false, advanced: true },
  placeholder: { label: '占位文字', prop: 'Input.placeholder', initial: '输入一句台词', advanced: true },
  type: {
    label: '输入类型', prop: 'Input.type', initial: 'text',
    options: ['text', 'search', 'email', 'url'], advanced: true,
  },
} as const

export const presets = [
  { label: '必填字段', values: { children: '昵称', defaultValue: '', required: true, placeholder: '输入昵称' } },
  { label: '只读', values: { children: '用户编号', defaultValue: '10425', readOnly: true } },
  { label: '禁用', values: { children: '邮箱', type: 'email', defaultValue: 'info@example.com', disabled: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const readOnly = p.readOnly
  const disabled = p.disabled
  const markRequired = p.required
  const required = markRequired && !disabled && !readOnly
  const id = useId()

  return (
    <Stack gap={2} width="full" maxWidth="sm">
      <Label htmlFor={id}>
        {p.children}
        {required && <Text size="sm" tone="muted">必填</Text>}
      </Label>
      <Input
        id={id}
        type={p.type}
        placeholder={p.placeholder}
        defaultValue={p.defaultValue}
        required={required}
        readOnly={readOnly}
        disabled={disabled}
      />
    </Stack>
  )
}
