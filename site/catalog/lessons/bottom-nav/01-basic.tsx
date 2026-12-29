// 切换片单
// 用 `active` 标出当前栏目。试着把「正在看」拖到「想看」，松手后片单会跟着切换。
import { useState } from 'react'
import { Bookmark, CirclePlay, Heart } from 'lucide-react'
import { BottomNav, Motion, Stack, Text } from 'zoxui'

const lists = [
  { label: '正在看', icon: <CirclePlay aria-hidden />, titles: ['葬送的芙莉莲', '夏目友人帐'] },
  { label: '想看', icon: <Bookmark aria-hidden />, titles: ['侧耳倾听', '千年女优'] },
  { label: '喜欢', icon: <Heart aria-hidden />, titles: ['千与千寻', '龙猫'] },
]

export default function Example() {
  const [current, setCurrent] = useState(0)
  const items = lists.map(({ label, icon }, i) => ({
    label, icon, active: current === i, onClick: () => setCurrent(i),
  }))
  return (
    <Stack width="full">
      <Text size="lg" weight="semibold">我的片单</Text>
      <div role="status">
        <Motion key={current} duration="fast">
          <Stack gap={2}>
            {lists[current].titles.map(title => <Text key={title}>{title}</Text>)}
          </Stack>
        </Motion>
      </div>
      <BottomNav items={items} aria-label="我的片单" />
    </Stack>
  )
}
