// 用颜色区分状态
// 用 `tone` 设置提示文字的颜色。即使看不出颜色差别，也能从文字判断字幕是否同步成功。
import { Stack, Text } from 'zoxui'

export default function Example() {
  return (
    <Stack gap={2}>
      <Text size="sm" tone="muted">正在同步字幕</Text>
      <Text size="sm" tone="success">字幕已同步</Text>
      <Text size="sm" tone="destructive">字幕同步失败，请重试</Text>
    </Stack>
  )
}
