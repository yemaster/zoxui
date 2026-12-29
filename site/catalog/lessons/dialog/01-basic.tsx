// 打开和关闭对话框
// 把「查看台词」按钮放进 `DialogTrigger` 就能用它打开对话框。按 Esc 或点击右上角的关闭按钮就能返回。
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from 'zoxui'

export default function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary">查看台词</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>《千与千寻》钱婆婆</DialogTitle>
          <DialogDescription>「一度发生过的事并不会遗忘，而是一时间想不起而已。」</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}
