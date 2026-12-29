// 未读邮件数
// 点击「全部标为已读」，未读数就会消失。再点「标为未读」可以恢复。
import { useState } from 'react'
import { Badge, Button, Stack, Text } from 'zoxui'

export default function Example() {
  const [unread, setUnread] = useState(3)

  return (
    <Stack direction="row" align="center" gap={2} wrap>
      <Text>收件箱</Text>
      {unread > 0 && <Badge>{unread} 封未读</Badge>}
      <Button size="sm" variant="ghost" onClick={() => setUnread(unread ? 0 : 3)}>
        {unread ? '全部标为已读' : '标为未读'}
      </Button>
    </Stack>
  )
}
