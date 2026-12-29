// 暂停和恢复消息提醒
// 点击「恢复提醒」，提示会变成「新消息提醒已恢复」。再点「暂停提醒」就能关掉提醒。
import { useState } from 'react'
import { Alert, Button } from 'zoxui'

export default function Example() {
  const [muted, setMuted] = useState(true)

  return (
    <Alert tone={muted ? 'warning' : 'success'} title={muted ? '新消息提醒已暂停' : '新消息提醒已恢复'}>
      <Button variant="link" size="sm" onClick={() => setMuted(!muted)}>
        {muted ? '恢复提醒' : '暂停提醒'}
      </Button>
    </Alert>
  )
}
