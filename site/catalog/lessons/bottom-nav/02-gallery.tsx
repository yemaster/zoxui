// 照片上的液态玻璃
// 把导航放进 `ScrollArea` 的 `floating` 插槽，位置设为 `absolute`。上下滚动照片，留意底栏边缘的折射。
import { useState } from 'react'
import { Mountain, Sunrise, Waves } from 'lucide-react'
import { BottomNav, ScrollArea, Text } from 'zoxui'

// 在应用入口引入 zoxui/liquid.css。
const albums = [
  { label: '海岸', icon: <Waves aria-hidden />, title: '海边散步' },
  { label: '山间', icon: <Mountain aria-hidden />, title: '山谷里的湖' },
  { label: '晨光', icon: <Sunrise aria-hidden />, title: '日出之前' },
]

export default function Example() {
  const [current, setCurrent] = useState(0)
  const items = albums.map(({ label, icon }, i) => ({
    label, icon, active: current === i, onClick: () => setCurrent(i),
  }))
  return (
    <ScrollArea height={288} aria-label="旅行照片" scrollbar="none"
      floating={<BottomNav items={items} position="absolute" variant="liquid" aria-label="旅行相册" />}>
      <Text as="p" role="status" weight="medium">{albums[current].title}</Text>
      {/* 在这里放当前相册的照片。 */}
    </ScrollArea>
  )
}
