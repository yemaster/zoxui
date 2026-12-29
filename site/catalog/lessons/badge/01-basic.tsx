// 标注集数
// 用默认样式突出「新番」，用 `variant="secondary"` 显示集数。
import { Badge, Stack } from 'zoxui'

export default function Example() {
  return (
    <Stack direction="row" gap={2} wrap>
      <Badge>新番</Badge>
      <Badge variant="secondary">全 12 集</Badge>
    </Stack>
  )
}
