import { useState } from 'react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { Button, Tooltip, TooltipContent, TooltipTrigger } from 'zoxui'

export default function TooltipDemo() {
  const [saved, setSaved] = useState(false)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          size="icon"
          variant={saved ? 'default' : 'secondary'}
          aria-label="书签"
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
        >
          {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top">{saved ? '移除书签' : '添加书签'}</TooltipContent>
    </Tooltip>
  )
}
