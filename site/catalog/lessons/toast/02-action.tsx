// 撤销归档
// 用 `action` 在通知里加上「撤销」按钮。归档邮件后，点它就能把邮件移回收件箱。
import { useState } from 'react'
import { Button, toast } from 'zoxui'

export default function Example() {
  const [archived, setArchived] = useState(false)
  function archive() {
    setArchived(true)
    toast('邮件已归档', {
      action: { label: '撤销', onClick: () => setArchived(false) },
    })
  }
  return (
    <Button variant="secondary" onClick={archived ? () => setArchived(false) : archive}>
      {archived ? '移回收件箱' : '归档邮件'}
    </Button>
  )
}
