// 从相册移出照片
// 用 `description` 说明原图会保留，把 `confirmText` 设为「移出」。确认后还可以撤销。
import { useState } from 'react'
import { Button, Popconfirm } from 'zoxui'

export default function Example() {
  const [removed, setRemoved] = useState(false)

  if (removed) return <Button variant="secondary" onClick={() => setRemoved(false)}>放回相册</Button>
  return (
    <Popconfirm variant="destructive" title="要把这张照片移出相册吗？" description="你仍然可以在图库里找到原图。"
      confirmText="移出" onConfirm={() => setRemoved(true)}>
      <Button variant="secondary">移出相册</Button>
    </Popconfirm>
  )
}
