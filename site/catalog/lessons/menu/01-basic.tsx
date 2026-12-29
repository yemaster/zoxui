// 横排菜单
// 按住「晨光」拖到「午后」，松手后就能看到七里滨的拍摄信息。
import { useState } from 'react'
import { Menu, Motion, Stack, Text } from 'zoxui'

const places = [
  { value: 'morning', label: '晨光', title: '诹访湖', note: '清晨 5:40 · 12 张照片' },
  { value: 'day', label: '午后', title: '七里滨', note: '下午 2:15 · 28 张照片' },
  { value: 'evening', label: '黄昏', title: '上高地', note: '傍晚 6:20 · 9 张照片' },
]

export default function Example() {
  const [value, setValue] = useState('morning')
  const place = places.find(item => item.value === value)!
  return (
    <Stack width="full">
      <Menu items={places} value={value} onValueChange={setValue} aria-label="取景时间" />
      <Stack role="status" gap={1}>
        <Motion key={value} duration="fast">
          <Stack gap={1}>
            <Text size="xl" weight="semibold">{place.title}</Text>
            <Text tone="muted" size="sm">{place.note}</Text>
          </Stack>
        </Motion>
      </Stack>
    </Stack>
  )
}
