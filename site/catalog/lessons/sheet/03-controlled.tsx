// 确认后再筛选
// 勾选「只看未读」后，点击「应用」才会更改筛选条件。直接关掉抽屉会保留原来的选择。
import { useState } from 'react'
import { Button, Checkbox, Label, Sheet, SheetContent, SheetTitle, SheetTrigger, Stack } from 'zoxui'

export default function Example() {
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="secondary">{unread ? '仅未读邮件' : '全部邮件'}</Button>
      </SheetTrigger>
      <SheetContent aria-describedby={undefined}>
        <SheetTitle>筛选邮件</SheetTitle>
        <form onSubmit={event => {
          event.preventDefault()
          setUnread(new FormData(event.currentTarget).has('unread'))
          setOpen(false)
        }}>
          <Stack gap={6}>
            <Label><Checkbox name="unread" defaultChecked={unread} />只看未读</Label>
            <Button type="submit">应用</Button>
          </Stack>
        </form>
      </SheetContent>
    </Sheet>
  )
}
