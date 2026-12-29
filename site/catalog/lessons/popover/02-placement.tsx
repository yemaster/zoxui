// 调整气泡位置
// 用 `side` 让气泡优先在按钮上方打开，用 `align` 对齐左边缘，再用 `sideOffset` 留出 12 像素的间距。
import { useId, useState } from 'react'
import {
  Button, Label, Popover, PopoverContent, PopoverTitle, PopoverTrigger, Stack, Switch,
} from 'zoxui'

export default function Example() {
  const title = useId()
  const [silent, setSilent] = useState(false)

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">{silent ? '已静音' : '接收提醒'}</Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={12} aria-labelledby={title}>
        <Stack gap={3}>
          <PopoverTitle id={title}>周末放映会群聊</PopoverTitle>
          <Label><Switch checked={silent} onCheckedChange={setSilent} />静音</Label>
        </Stack>
      </PopoverContent>
    </Popover>
  )
}
