// 照片上的工具栏
// 用 `blur` 稍微模糊照片。点一下「喜欢」或「收藏」，按钮会带一层浅底色。再点一次即可取消。
import { useState } from 'react'
import { Bookmark, Heart } from 'lucide-react'
import { Toolbar, ToolbarButton } from 'zoxui'

export default function Example() {
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)

  return (
    <Toolbar aria-label="照片操作" variant="liquid" blur={6} tint={18}>
      <ToolbarButton size="icon" aria-label="喜欢" aria-pressed={liked} onClick={() => setLiked(!liked)}>
        <Heart aria-hidden />
      </ToolbarButton>
      <ToolbarButton size="icon" aria-label="收藏" aria-pressed={saved} onClick={() => setSaved(!saved)}>
        <Bookmark aria-hidden />
      </ToolbarButton>
    </Toolbar>
  )
}
