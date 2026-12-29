// 确认后再执行
// 点击「暂停提醒」会先弹出确认框。只有点击确认按钮，`Popconfirm` 才会调用 `onConfirm`。
import { useState } from 'react'
import { Button, Popconfirm } from 'zoxui'

export default function Example() {
  const [muted, setMuted] = useState(false)
  const action = muted ? '恢复提醒' : '暂停提醒'

  return (
    <Popconfirm title={action + '？'} confirmText={action} onConfirm={() => setMuted(!muted)}>
      <Button variant="secondary">{action}</Button>
    </Popconfirm>
  )
}
