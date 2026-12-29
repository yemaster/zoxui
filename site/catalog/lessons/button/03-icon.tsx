// 图标按钮
// 点击图标可以添加或移除书签。用 `aria-label` 给按钮命名，用 `aria-pressed` 表示是否已添加书签。
import { useState } from 'react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { Button } from 'zoxui'

export default function Example() {
  const [marked, setMarked] = useState(false)
  return (
    <Button size="icon" variant="secondary" aria-label="书签"
      aria-pressed={marked} onClick={() => setMarked(!marked)}>
      {marked ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
    </Button>
  )
}
