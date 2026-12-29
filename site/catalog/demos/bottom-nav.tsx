import { useState } from 'react'
import { Heart, Images, Search } from 'lucide-react'
import { BottomNav } from 'zoxui'

const albums = [
  { label: '照片', icon: <Images aria-hidden /> },
  { label: '收藏', icon: <Heart aria-hidden /> },
  { label: '搜索', icon: <Search aria-hidden /> },
]

export default function BottomNavDemo() {
  const [current, setCurrent] = useState(0)
  const items = albums.map((album, i) => ({
    ...album, active: current === i, onClick: () => setCurrent(i),
  }))
  return <BottomNav items={items} position="inline" aria-label="照片图库" />
}
