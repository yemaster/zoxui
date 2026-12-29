import { useId, useState } from 'react'
import { Pencil } from 'lucide-react'
import {
  Button, Dialog, DialogClose, DialogContent, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger, Input, Label, Stack,
} from 'zoxui'

export default function DialogDemo() {
  const id = useId()
  const [name, setName] = useState('湘北队训练表')
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" aria-label={'重命名' + name}>
          {name}<Pencil aria-hidden />
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>重命名</DialogTitle>
        </DialogHeader>
        <form onSubmit={event => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setName(String(data.get('name')).trim())
          setOpen(false)
        }}>
          <Stack gap={5}>
            <Stack gap={2}>
              <Label htmlFor={id}>文件名</Label>
              <Input
                id={id}
                name="name"
                defaultValue={name}
                maxLength={12}
                pattern=".*\S.*"
                title="文件名不能只填空格"
                required
              />
            </Stack>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">取消</Button>
              </DialogClose>
              <Button type="submit">保存</Button>
            </DialogFooter>
          </Stack>
        </form>
      </DialogContent>
    </Dialog>
  )
}
