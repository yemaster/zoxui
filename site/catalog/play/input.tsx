import { useId, useState } from 'react'
import { Input, Label, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  type: { label: '输入类型', options: ['text', 'email', 'search', 'url', 'tel', 'password'], initial: 'text', reset: true },
  size: { label: '尺寸', options: ['sm', 'default', 'lg'], names: ['小', '中', '大'], initial: 'default' },
  variant: { label: '外观', options: ['filled', 'plain'], names: ['填充', '透明'], initial: 'filled' },
  placeholder: { label: '占位文字', initial: '请输入' },
  defaultValue: { label: '初始内容', initial: '', advanced: true, placeholder: '留空显示占位文字', reset: true },
  maxLength: { label: '长度上限', min: 10, max: 120, step: 10, initial: 60, advanced: true },
  readOnly: { label: '只读', initial: false, advanced: true, disabledWhen: { disabled: [true] } },
  required: { label: '必填', initial: false, advanced: true, disabledWhen: { disabled: [true], readOnly: [true] } },
  invalid: { label: '初始错误', prop: 'aria-invalid', initial: false, reset: true },
  disabled: { label: '禁用', initial: false },
} as const

export const presets = [
  { label: '邮箱', values: { type: 'email', placeholder: 'name@example.com' } },
  { label: '搜索', values: { type: 'search', placeholder: '按文件名查找' } },
  { label: '校验错误', values: { type: 'url', defaultValue: 'example.com', placeholder: 'https://example.com', invalid: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const type = p.type
  const required = p.required && !p.readOnly && !p.disabled
  const id = useId()
  const [invalid, setInvalid] = useState(p.invalid)
  const label = labels[type]

  return (
    <Stack width="full" maxWidth="sm" gap={2}>
      <Label htmlFor={id}>{label}{required && '（必填）'}</Label>
      <Input
        id={id}
        type={type}
        variant={p.variant}
        size={p.size}
        maxLength={p.maxLength}
        readOnly={p.readOnly}
        required={required}
        placeholder={p.placeholder}
        defaultValue={p.defaultValue}
        disabled={p.disabled}
        aria-invalid={invalid}
        aria-describedby={invalid ? id + '-error' : undefined}
        onBlur={event => setInvalid(!event.currentTarget.validity.valid)}
        onChange={() => setInvalid(false)}
      />
      {invalid && (
        <Text id={id + '-error'} role="alert" tone="destructive" size="sm">
          请检查{label}的格式
        </Text>
      )}
    </Stack>
  )
}

const labels = { text: '项目名称', email: '联系邮箱', search: '搜索文件', url: '项目地址', tel: '联系电话', password: '密码' }
