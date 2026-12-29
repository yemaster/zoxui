// 拖动时跳过禁用项
// 从「展览」拖到「工作坊」时会跳过已禁用的「讲座」。松手前按 Esc 就能取消切换。
import { useState } from 'react'
import { Images, Palette } from 'lucide-react'
import { Menu, Motion, Stack, Text } from 'zoxui'

const items = [
  { value: 'show', label: '展览' },
  { value: 'talk', label: '讲座', disabled: true },
  { value: 'studio', label: '工作坊' },
]

export default function Example() {
  const [value, setValue] = useState('show')
  const show = value === 'show'
  const Icon = show ? Images : Palette
  return (
    <Stack width="full">
      <Menu items={items} size="sm" value={value} onValueChange={setValue} aria-label="今日活动" />
      <Stack role="status" align="center">
        <Motion key={value} duration="fast">
          <Stack align="center" gap={1}>
            <Text tone="primary"><Icon aria-hidden /></Text>
            <Text size="lg" weight="semibold">{show ? '纸上的海' : '植物拓印'}</Text>
            <Text size="sm" tone="muted">{show ? '一号展厅 · 10:00' : '版画室 · 14:30'}</Text>
          </Stack>
        </Motion>
      </Stack>
    </Stack>
  )
}
