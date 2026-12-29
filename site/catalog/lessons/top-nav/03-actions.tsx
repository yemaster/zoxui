// 把操作放在右侧
// 把「收藏」按钮放在 `actions` 里。这里没有传 `items`，所以窄屏上也不会出现菜单按钮。
import { useState } from 'react'
import { Bookmark } from 'lucide-react'
import { Button, Stack, TopNav } from 'zoxui'

export default function Example() {
  const [saved, setSaved] = useState(false)
  return (
    <Stack width="full">
      <TopNav
        brand="龙猫"
        actions={
          <Button size="sm" variant="secondary" onClick={() => setSaved(!saved)}>
            <Bookmark aria-hidden />{saved ? '取消收藏' : '收藏'}
          </Button>
        }
      />
    </Stack>
  )
}
