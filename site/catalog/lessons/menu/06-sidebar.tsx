// 侧栏菜单
// 用 `group` 给电影和剧集加上「片单」标题。开启 `accordion` 后，展开「剧集」会自动收起「电影」。
import { useState } from 'react'
import { Menu, Motion, Stack, Text } from 'zoxui'

const items = [
  { value: 'film', label: '电影', group: '片单', children: [
    { value: 'spirited', label: '千与千寻' },
    { value: 'totoro', label: '龙猫' },
  ] },
  { value: 'tv', label: '剧集', group: '片单', children: [
    { value: 'mushi', label: '虫师' },
    { value: 'hyouka', label: '冰菓' },
  ] },
]

const films = items.flatMap(item => item.children)
const year: Record<string, string> = { spirited: '2001', totoro: '1988', mushi: '2005', hyouka: '2012' }

export default function Example() {
  const [value, setValue] = useState('spirited')
  const film = films.find(item => item.value === value)
  return (
    <Stack direction="row" width="full" gap={4}>
      <Menu items={items} aria-label="影片分类" orientation="vertical" size="sm" accordion
        defaultExpandedKeys={['film']} value={value} onValueChange={setValue} />
      <Stack role="status" justify="center" gap={1}>
        <Motion key={value} duration="fast">
          <Stack gap={1}>
            <Text size="lg" weight="semibold">{film?.label}</Text>
            <Text size="sm" tone="muted">{year[value]} 年</Text>
          </Stack>
        </Motion>
      </Stack>
    </Stack>
  )
}
