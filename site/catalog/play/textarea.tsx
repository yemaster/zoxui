import { useId, useState } from 'react'
import { Label, Stack, Text, Textarea } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  size: { label: '尺寸', options: ['sm', 'default', 'lg'], names: ['小', '中', '大'], initial: 'default' },
  variant: { label: '外观', options: ['filled', 'plain'], names: ['填充', '透明'], initial: 'filled' },
  rows: { label: '可见行数', initial: 4, min: 3, max: 8, step: 1 },
  maxLength: { label: '长度上限', initial: 120, min: 20, max: 300, step: 20 },
  placeholder: { label: '占位文字', initial: '写下你的观后感' },
  readOnly: { label: '只读', initial: false, advanced: true, disabledWhen: { disabled: [true] } },
  required: { label: '必填', initial: false, advanced: true, disabledWhen: { disabled: [true], readOnly: [true] } },
  defaultValue: { label: '初始内容', initial: '', advanced: true, reset: true },
  resize: { label: '调整高度', options: ['vertical', 'none'], names: ['可拖动', '固定'], initial: 'vertical', advanced: true },
  disabled: { label: '禁用', initial: false },
} as const

export const presets = [
  { label: '动画对白', values: { rows: 4, maxLength: 80, placeholder: '输入角色名和台词', defaultValue: '小新「你回来啦！」\n美伢「小新，是『我回来啦』！」\n小新「是！你回来了！」' } },
  { label: '写影评', values: { rows: 7, maxLength: 300, placeholder: '哪一幕让你印象最深？' } },
] as const

export default function Example(p: Values<typeof controls>) {
  const id = useId()
  const required = p.required && !p.disabled && !p.readOnly
  const [text, setText] = useState(p.defaultValue)
  const value = text.slice(0, p.maxLength)

  return (
    <Stack width="full" maxWidth="sm" gap={2}>
      <Stack direction="row" align="center" justify="between">
        <Label htmlFor={id}>观影笔记{required && '（必填）'}</Label>
        <Text id={id + '-count'} size="sm" tone="muted">{value.length} / {p.maxLength}</Text>
      </Stack>
      <Textarea
        id={id}
        size={p.size}
        variant={p.variant}
        rows={p.rows}
        resize={p.resize}
        readOnly={p.readOnly}
        required={required}
        maxLength={p.maxLength}
        placeholder={p.placeholder}
        disabled={p.disabled}
        aria-describedby={id + '-count'}
        value={value}
        onChange={event => setText(event.currentTarget.value)}
      />
    </Stack>
  )
}
