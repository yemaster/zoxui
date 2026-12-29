import { useId } from 'react'
import { Label, PasswordInput, Stack, Text } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  size: { label: '尺寸', options: ['sm', 'default', 'lg'], names: ['小', '中', '大'], initial: 'default' },
  variant: { label: '外观', options: ['filled', 'plain'], names: ['填充', '透明'], initial: 'filled' },
  placeholder: { label: '占位文字', initial: '请输入示例文字' },
  autoComplete: {
    label: '自动填充', options: ['current-password', 'new-password'],
    names: ['已有密码', '新密码'], initial: 'current-password',
  },
  disabled: { label: '禁用', initial: false },
  required: { label: '必填', initial: false, advanced: true, disabledWhen: { disabled: [true] } },
  minLength: { label: '最小长度', initial: 8, min: 4, max: 20, advanced: true },
  showLabel: { label: '显示按钮名称', initial: '显示密码', required: true, advanced: true },
  hideLabel: { label: '隐藏按钮名称', initial: '隐藏密码', required: true, advanced: true },
} as const

export const presets = [
  { label: '紧凑', values: { size: 'sm' } },
  { label: '新密码', values: { autoComplete: 'new-password', required: true, minLength: 12 } },
  { label: '禁用', values: { disabled: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const id = useId()
  const required = p.required
  const disabled = p.disabled
  const minLength = p.minLength

  return (
    <Stack width="full" maxWidth="sm" gap={2}>
      <Label htmlFor={id}>密码{required && !disabled && '（必填）'}</Label>
      <PasswordInput
        id={id}
        size={p.size}
        variant={p.variant}
        placeholder={p.placeholder}
        autoComplete={p.autoComplete}
        disabled={disabled}
        required={required && !disabled}
        minLength={minLength}
        showLabel={p.showLabel}
        hideLabel={p.hideLabel}
        aria-describedby={id + '-hint'}
      />
      <Text id={id + '-hint'} size="sm" tone="muted">至少 {minLength} 个字符</Text>
    </Stack>
  )
}
