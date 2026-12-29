// 显示完成百分比
// `max` 默认为 100，所以 `value={65}` 表示已完成 65%。用 `aria-label` 告诉读屏软件正在备份相册。
import { Progress, Stack, Text } from 'zoxui'

export default function Example() {
  return (
    <Stack width="full" gap={2}>
      <Text size="sm">相册已备份 65%</Text>
      <Progress value={65} aria-label="相册备份" />
    </Stack>
  )
}
