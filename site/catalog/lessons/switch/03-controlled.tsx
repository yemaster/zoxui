// 隐藏消息内容
// 用 `checked` 控制开关。关掉预览后，只能看到谁发了消息、发了几条。
import { useState } from 'react'
import { Label, Stack, Switch, Text } from 'zoxui'

export default function Example() {
  const [preview, setPreview] = useState(true)
  return (
    <Stack gap={4}>
      <Label>
        <Switch checked={preview} onCheckedChange={setPreview} />
        显示消息预览
      </Label>
      <Text size="sm" tone="muted" role="status">
        {preview ? '千反田爱瑠「我很好奇！」' : '千反田爱瑠 · 1 条新消息'}
      </Text>
    </Stack>
  )
}
