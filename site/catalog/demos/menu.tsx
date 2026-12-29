import { useState } from 'react'
import { Menu, Motion, Stack, Text } from 'zoxui'

const items = [
  { value: 'recent', label: '最近', title: '千与千寻' },
  { value: 'saved', label: '收藏', title: '龙猫' },
  { value: 'later', label: '待看', title: '侧耳倾听' },
]

export default function MenuDemo() {
  const [value, setValue] = useState('recent')
  return (
    <Stack width="full" align="center">
      <Menu items={items} size="sm" value={value} onValueChange={setValue} aria-label="片单" />
      <Motion key={value} duration="fast">
        <Text role="status">{items.find(item => item.value === value)?.title}</Text>
      </Motion>
    </Stack>
  )
}
