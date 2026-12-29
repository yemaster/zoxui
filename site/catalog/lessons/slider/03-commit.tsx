// 松手后再提交
// 拖动时，`onValueChange` 会更新上方的百分比。松手或用方向键调节后，`onValueCommit` 才会更新下方的值。
import { useState } from 'react'
import { Slider, Stack, Text } from 'zoxui'

export default function Example() {
  const [value, setValue] = useState([75])
  const [committed, setCommitted] = useState(75)
  return (
    <Stack width="full" gap={2}>
      <Text size="sm">图片质量 {value[0]}%</Text>
      <Slider
        aria-label="图片质量（百分比）"
        value={value}
        onValueChange={setValue}
        onValueCommit={([next]) => setCommitted(next)}
      />
      <Text size="sm" tone="muted" role="status">上次确认的图片质量 {committed}%</Text>
    </Stack>
  )
}
