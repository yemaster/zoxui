// 导出时防止重复点击
// 开启 `loading` 后，按钮会显示加载图标，暂时无法点击。关掉「处理中」开关，就能再次点击「导出」。
import { useState } from 'react'
import { Button, Label, Stack, Switch } from 'zoxui'

export default function Example() {
  const [busy, setBusy] = useState(true)
  return (
    <Stack direction="row" align="center" gap={4} wrap>
      <Button loading={busy} onClick={() => setBusy(true)}>导出</Button>
      <Label><Switch checked={busy} onCheckedChange={setBusy} />处理中</Label>
    </Stack>
  )
}
