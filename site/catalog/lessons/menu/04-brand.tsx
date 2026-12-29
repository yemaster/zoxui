// 站点名称和收藏按钮
// 用 `logo` 和 `brand` 显示站点标志和名称，把收藏按钮放进 `actions`。窗口变窄时，菜单会另起一行。
import { useState } from 'react'
import { Bookmark, Mountain } from 'lucide-react'
import { Button, Menu, Motion, Stack, Text } from 'zoxui'

const places = [
  { value: 'lake', label: '湖泊', title: '河口湖', distance: '环湖步道 · 17 km' },
  { value: 'hill', label: '山野', title: '高尾山', distance: '一号路 · 3.8 km' },
  { value: 'sea', label: '海岸', title: '镰仓', distance: '七里滨 · 3 km' },
]

export default function Example() {
  const [value, setValue] = useState('lake')
  const [saved, setSaved] = useState<string[]>([])
  const current = places.find(item => item.value === value)!
  const marked = saved.includes(value)
  return (
    <Stack width="full">
      <Menu logo={<Mountain aria-hidden />} brand="山行" items={places} size="sm"
        value={value} onValueChange={setValue} aria-label="路线分类"
        actions={
          <Button variant="ghost" size="sm" aria-pressed={marked}
            onClick={() => setSaved(marked ? saved.filter(id => id !== value) : [...saved, value])}>
            <Bookmark aria-hidden />{marked ? '已收藏' : '收藏'}
          </Button>
        } />
      <Stack role="status" gap={1}>
        <Motion key={value} duration="fast">
          <Stack gap={1}>
            <Text weight="semibold" size="lg">{current.title}</Text>
            <Text size="sm" tone="muted">{current.distance}</Text>
          </Stack>
        </Motion>
      </Stack>
    </Stack>
  )
}
