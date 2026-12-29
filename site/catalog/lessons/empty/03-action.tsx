// 查看全部番剧
// 还没有收藏时，可以在 `Empty` 里放一个「查看全部」按钮，让读者直接浏览片单。
import { useState } from 'react'
import { Bookmark } from 'lucide-react'
import { Button, Empty, Stack, Text } from 'zoxui'

export default function Example() {
  const [favoritesOnly, setFavoritesOnly] = useState(true)

  if (favoritesOnly) {
    return (
      <Empty icon={<Bookmark />} title="还没收藏过番剧">
        <Button size="sm" onClick={() => setFavoritesOnly(false)}>查看全部</Button>
      </Empty>
    )
  }

  return (
    <Stack align="center">
      <Text>灌篮高手、冰菓、火影忍者</Text>
      <Button size="sm" variant="secondary" onClick={() => setFavoritesOnly(true)}>只看收藏</Button>
    </Stack>
  )
}
