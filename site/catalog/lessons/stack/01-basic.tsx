// 上下排列
// `Stack` 默认把内容从上往下排。这里用 `gap={1}` 让台词和出处相隔 4 像素。
import { Stack, Text } from 'zoxui'

export default function Example() {
  return (
    <Stack gap={1}>
      <Text weight="medium">「你喜欢……打篮球吗？」</Text>
      <Text size="sm" tone="muted">《灌篮高手》赤木晴子</Text>
    </Stack>
  )
}
