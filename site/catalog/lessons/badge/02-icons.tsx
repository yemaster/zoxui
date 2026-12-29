// 显示审核状态
// 用 `variant` 区分审核结果。文字已经说明了状态，给图标加上 `aria-hidden`，避免读屏软件重复朗读。
import { Check, CircleAlert, Clock } from 'lucide-react'
import { Badge, Stack } from 'zoxui'

export default function Example() {
  return (
    <Stack direction="row" gap={2} wrap>
      <Badge variant="success"><Check aria-hidden />已通过</Badge>
      <Badge variant="warning"><Clock aria-hidden />待审核</Badge>
      <Badge variant="destructive"><CircleAlert aria-hidden />未通过</Badge>
    </Stack>
  )
}
