import { Badge, Stack } from 'zoxui'

export default function BadgeDemo() {
  return (
    <Stack direction="row" justify="center" gap={2} wrap>
      <Badge variant="secondary">草稿</Badge>
      <Badge>审核中</Badge>
      <Badge variant="warning">待修改</Badge>
      <Badge variant="success">已发布</Badge>
      <Badge variant="destructive">发布失败</Badge>
    </Stack>
  )
}
