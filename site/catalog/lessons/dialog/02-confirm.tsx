// 归档前确认
// 把「归档」和「取消」分别放进 `DialogClose`，点击任一按钮都能关闭对话框。邮件归档后还可以移回收件箱。
import { useState } from 'react'
import {
  Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader,
  DialogFooter, DialogTitle, DialogTrigger,
} from 'zoxui'

export default function Example() {
  const [archived, setArchived] = useState(false)
  const action = archived ? '移回收件箱' : '归档'

  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary">{action}</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>要把这封邮件{action}吗？</DialogTitle>
          <DialogDescription>邮件内容和附件都会保留。</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button variant="secondary">取消</Button></DialogClose>
          <DialogClose asChild>
            <Button onClick={() => setArchived(!archived)}>{action}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
