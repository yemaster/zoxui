// 比较字重
// 同一句台词用了四种 `weight`。从上到下，笔画逐渐变粗。
import { Stack, Text } from 'zoxui'

export default function Example() {
  return (
    <Stack gap={2}>
      <Text weight="regular">400　我很好奇！</Text>
      <Text weight="medium">500　我很好奇！</Text>
      <Text weight="semibold">600　我很好奇！</Text>
      <Text weight="bold">700　我很好奇！</Text>
      <Text size="sm" tone="muted">《冰菓》千反田爱瑠</Text>
    </Stack>
  )
}
