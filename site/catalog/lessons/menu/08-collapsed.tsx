// 折叠侧栏
// 收起侧栏后只显示图标。按上下方向键切换时，焦点会跳过已禁用的「共享」。
import { useState } from 'react'
import { Images, PanelLeft, Star, Users } from 'lucide-react'
import { Button, Menu, Motion, Stack, Text } from 'zoxui'

const items = [
  { value: 'all', label: '图库', icon: <Images aria-hidden />, count: 128 },
  { value: 'shared', label: '共享', icon: <Users aria-hidden />, disabled: true },
  { value: 'favorites', label: '收藏', icon: <Star aria-hidden />, count: 16 },
]

export default function Example() {
  const [collapsed, setCollapsed] = useState(true)
  const [value, setValue] = useState('all')
  const album = items.find(item => item.value === value)!
  return (
    <Stack direction="row" width="full" gap={4}>
      <Stack gap={2}>
        <Button size="icon-sm" variant="ghost" aria-label={collapsed ? '展开侧栏' : '收起侧栏'}
          aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
          <PanelLeft aria-hidden />
        </Button>
        <Menu items={items} size="sm" orientation="vertical" collapsed={collapsed}
          value={value} onValueChange={setValue} aria-label="相册" />
      </Stack>
      <Stack role="status" gap={1} justify="center">
        <Motion key={value} duration="fast">
          <Stack gap={1}>
            <Text weight="semibold" size="lg">{album.label}</Text>
            <Text tone="muted" size="sm">{album.count} 张照片</Text>
          </Stack>
        </Motion>
      </Stack>
    </Stack>
  )
}
