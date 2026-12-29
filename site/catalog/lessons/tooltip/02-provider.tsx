// 在按钮之间移动鼠标
// 这里用 `TooltipProvider` 把首次等待时间设为 600 毫秒。提示消失后，在 400 毫秒内移到另一个按钮，就能立刻看到新提示。
import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Button, Stack, Text, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from 'zoxui'

export default function Example() {
  const [count, setCount] = useState(2)

  return (
    <TooltipProvider delayDuration={600} skipDelayDuration={400}>
      <Stack direction="row" align="center">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon-sm" variant="secondary" aria-label="减少票数"
              disabled={count === 1} onClick={() => setCount(count - 1)}>
              <Minus aria-hidden />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">减少一张票</TooltipContent>
        </Tooltip>
        <Text aria-live="polite">{count} 张票</Text>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon-sm" variant="secondary" aria-label="增加票数"
              onClick={() => setCount(count + 1)}>
              <Plus aria-hidden />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">增加一张票</TooltipContent>
        </Tooltip>
      </Stack>
    </TooltipProvider>
  )
}
