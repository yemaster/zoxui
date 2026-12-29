// 菜单两端对齐
// 设置 `splitAt="account"` 后，「账户」和「帮助」会靠右排列。放不下时，可以左右滚动菜单。
import { useState } from 'react'
import { Menu, Motion, Stack, Text } from 'zoxui'

const items = [
  { value: 'home', label: '首页', title: '本周新片', note: '6 部电影 · 2 部剧集' },
  { value: 'lists', label: '片单', title: '吉卜力作品集', note: '共 21 部电影' },
  { value: 'account', label: '账户', title: '观看记录', note: '昨天看了《红猪》' },
  { value: 'help', label: '帮助', title: '离线播放', note: '下载电影后，离线也能看。' },
]

export default function Example() {
  const [value, setValue] = useState('home')
  const current = items.find(item => item.value === value)!
  return (
    <Stack width="full">
      <Menu items={items} value={value} onValueChange={setValue} size="sm"
        splitAt="account" aria-label="放映室" />
      <Stack role="status" gap={1}>
        <Motion key={value} duration="fast">
          <Stack gap={1}>
            <Text size="lg" weight="semibold">{current.title}</Text>
            <Text tone="muted" size="sm">{current.note}</Text>
          </Stack>
        </Motion>
      </Stack>
    </Stack>
  )
}
