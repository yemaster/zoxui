// 保存邮箱后关闭
// 点击「保存」时，邮箱地址通过校验后才把 `open` 设为 `false`。地址填错了，可以直接在对话框里改。
import { useId, useState } from 'react'
import {
  Button, Dialog, DialogContent, DialogTitle, DialogTrigger, Input, Label, Stack,
} from 'zoxui'

export default function Example() {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary">{email ? '修改邮箱' : '设置邮箱'}</Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>设置邮箱</DialogTitle>
        <form onSubmit={event => {
          event.preventDefault()
          setEmail(String(new FormData(event.currentTarget).get('email')))
          setOpen(false)
        }}>
          <Stack gap={4}>
            <Stack gap={2}>
              <Label htmlFor={id}>接收通知的邮箱</Label>
              <Input id={id} type="email" name="email" defaultValue={email} required />
            </Stack>
            <Button type="submit">保存</Button>
          </Stack>
        </form>
      </DialogContent>
    </Dialog>
  )
}
