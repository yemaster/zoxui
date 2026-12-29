// 还不知道文件大小
// 关掉「已知文件大小」后，示例把 `value` 设为 `null`。这时只提示正在下载，不显示百分比。
import { useState } from 'react'
import { Label, Progress, Stack, Switch, Text } from 'zoxui'

export default function Example() {
  const [known, setKnown] = useState(true)

  return (
    <Stack width="full">
      <Label>
        <Switch checked={known} onCheckedChange={setKnown} />
        已知文件大小
      </Label>
      <Progress value={known ? 45 : null} aria-label="文件下载" />
      <Text size="sm" tone="muted">{known ? '已下载 45%' : '正在下载'}</Text>
    </Stack>
  )
}
