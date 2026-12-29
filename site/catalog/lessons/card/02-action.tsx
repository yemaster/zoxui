// 在标题旁放收藏按钮
// 把收藏按钮放进 `CardAction`。即使标题换行，按钮也会留在右侧，上下居中。
import { useState } from 'react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { Button, Card, CardAction, CardDescription, CardHeader, CardTitle } from 'zoxui'

export default function Example() {
  const [saved, setSaved] = useState(false)

  return (
    <Card>
      <CardHeader>
        <CardTitle>灌篮高手</CardTitle>
        <CardDescription>第 27 集 · 我想打篮球</CardDescription>
        <CardAction>
          <Button variant="ghost" size="icon" aria-label="收藏本集"
            aria-pressed={saved} onClick={() => setSaved(!saved)}>
            {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  )
}
