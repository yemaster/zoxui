import { useState } from 'react'
import { Checkbox, SettingsGroup, SettingsRow, Stack, Switch } from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  variant: { label: '外观', options: ['default', 'inset'], names: ['独立', '内嵌'], initial: 'default' },
  size: {
    label: '开关尺寸', prop: 'Switch.size',
    options: ['sm', 'default', 'lg'], names: ['小', '中', '大'], initial: 'default',
  },
  label: { label: '首行文字', prop: 'SettingsRow.label', initial: '允许通知', required: true },
  checkboxes: { label: '其余选项用复选框', prop: 'SettingsRow.children', initial: false },
  disabled: { label: '锁定设置', prop: 'Switch.disabled', initial: false },
  count: { label: '设置行数', prop: 'children', initial: 4, min: 2, max: 4, advanced: true },
  enabled: { label: '初始开启', prop: 'Switch.checked', initial: true, reset: true, advanced: true },
} as const

export const presets = [
  { label: '紧凑内嵌', values: { variant: 'inset', size: 'sm', count: 2 } },
  { label: '复选框', values: { checkboxes: true } },
  { label: '大号', values: { size: 'lg', count: 3 } },
  { label: '锁定', values: { disabled: true } },
] as const

export default function Example(p: Values<typeof controls>) {
  const disabled = p.disabled
  const size = p.size
  const checkboxes = p.checkboxes
  const rows = p.count
  const [enabled, setEnabled] = useState(p.enabled)
  const locked = disabled || !enabled

  return (
    <Stack width="full" maxWidth="sm">
      <SettingsGroup variant={p.variant} aria-label="通知偏好">
        <SettingsRow label={p.label}>
          <Switch size={size} checked={enabled} onCheckedChange={setEnabled} disabled={disabled} />
        </SettingsRow>
        {options.slice(0, rows - 1).map(({ label, checked }) => (
          <SettingsRow key={label} label={label}>
            {checkboxes
              ? <Checkbox defaultChecked={checked} disabled={locked} />
              : <Switch size={size} defaultChecked={checked} disabled={locked} />}
          </SettingsRow>
        ))}
      </SettingsGroup>
    </Stack>
  )
}

const options = [
  { label: '播放提示音', checked: true },
  { label: '显示应用角标', checked: true },
  { label: '锁屏时显示预览', checked: false },
]
