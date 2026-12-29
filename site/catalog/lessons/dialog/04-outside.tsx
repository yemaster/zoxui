// 避免误关对话框
// 在 `onInteractOutside` 中阻止默认行为。这样即使点到对话框外面，导出记录也会留在屏幕上。
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from 'zoxui'

export default function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary">查看导出记录</Button></DialogTrigger>
      <DialogContent onInteractOutside={event => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>导出记录</DialogTitle>
          <DialogDescription>已导出 36 张照片，跳过了 2 张重复的照片。</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}
