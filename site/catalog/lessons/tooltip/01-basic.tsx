// 给图标按钮加提示
// 用鼠标或 Tab 键移到星标上，就能看到提示。图标按钮仍需用 `aria-label` 说明用途。
import { useState } from 'react'
import { Star } from 'lucide-react'
import { Button, Tooltip, TooltipContent, TooltipTrigger } from 'zoxui'

export default function Example() {
  const [saved, setSaved] = useState(false)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button size="icon" variant={saved ? 'default' : 'secondary'}
          aria-label="收藏台词" aria-pressed={saved} onClick={() => setSaved(!saved)}>
          <Star aria-hidden />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{saved ? '取消收藏' : '收藏这句台词'}</TooltipContent>
    </Tooltip>
  )
}
