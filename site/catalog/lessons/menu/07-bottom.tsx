// 底部菜单
// 把菜单放在内容下方，用 `grow` 让三个选项平分整行宽度。要让导航悬浮在屏幕底部，可以用 `BottomNav`。
import { useState } from 'react'
import { Bookmark, Clock3, Heart } from 'lucide-react'
import { Menu, Motion, Stack, Text } from 'zoxui'

const items = [
  { value: 'history', label: '最近', icon: <Clock3 aria-hidden />, title: '夏目友人帐', note: '看到第 6 话' },
  { value: 'stars', label: '喜欢', icon: <Heart aria-hidden />, title: '葬送的芙莉莲', note: '第一季 · 28 话' },
  { value: 'next', label: '稍后', icon: <Bookmark aria-hidden />, title: '紫罗兰永恒花园', note: '还没开始看' },
]

export default function Example() {
  const [value, setValue] = useState('history')
  const current = items.find(item => item.value === value)!
  return (
    <Stack width="full">
      <Stack role="status" gap={1}>
        <Motion key={value} duration="fast">
          <Stack gap={1}>
            <Text weight="semibold" size="lg">{current.title}</Text>
            <Text tone="muted" size="sm">{current.note}</Text>
          </Stack>
        </Motion>
      </Stack>
      <Menu items={items} size="sm" value={value} onValueChange={setValue} grow aria-label="我的追番" />
    </Stack>
  )
}
