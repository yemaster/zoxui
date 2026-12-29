import { useState } from 'react'
import { Button, Popconfirm } from 'zoxui'

export default function PopconfirmDemo() {
  const [pinned, setPinned] = useState(false)
  const action = pinned ? '取消置顶' : '置顶'

  return (
    <Popconfirm title={action + '这条消息？'} confirmText={action} onConfirm={() => setPinned(!pinned)}>
      <Button variant="secondary">{action}</Button>
    </Popconfirm>
  )
}
