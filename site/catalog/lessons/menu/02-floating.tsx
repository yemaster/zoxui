// 悬浮菜单
// 用 `floating` 让菜单悬浮在照片上。按住「精选」左右拖动就能切换相册。在「外观」里打开「液态玻璃」，可以透过底板看到照片。
import { Aperture, Heart, Images } from 'lucide-react'
import { Menu } from 'zoxui'

const items = [
  { value: 'morning', label: '最近', icon: <Images aria-hidden /> },
  { value: 'day', label: '精选', icon: <Aperture aria-hidden /> },
  { value: 'evening', label: '收藏', icon: <Heart aria-hidden /> },
]

export default function Example() {
  return <Menu size="sm" aria-label="相册" items={items} defaultValue="day" floating grow />
}
