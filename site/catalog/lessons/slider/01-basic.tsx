// 调节音量
// `defaultValue` 接收一个数组。即使只有一个滑块，也要写成 `[40]`。
import { Slider, Stack, Text } from 'zoxui'

export default function Example() {
  return (
    <Stack width="full" gap={2}>
      <Text size="sm">音量</Text>
      <Slider aria-label="音量" defaultValue={[40]} />
    </Stack>
  )
}
