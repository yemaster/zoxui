import { useId, useState } from 'react'
import { Pencil } from 'lucide-react'
import {
  Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader,
  DialogTitle, DialogTrigger, Input, Label, Stack, Text,
} from 'zoxui'
import type { Values } from '../controls'

export const controls = {
  title: { label: '标题', prop: 'DialogTitle.children', initial: '编辑署名', required: true },
  modal: { label: '模态对话框', initial: true },
  showCloseButton: { label: '显示关闭按钮', prop: 'DialogContent.showCloseButton', initial: true },
  description: { label: '说明', prop: 'DialogDescription.children', initial: '署名会显示在文章末尾。', required: true, advanced: true },
  closeLabel: {
    label: '关闭按钮名称', prop: 'DialogContent.closeLabel', initial: '关闭', required: true,
    disabledWhen: { showCloseButton: [false] }, advanced: true,
  },
  preventOutside: { label: '点击外部不关闭', prop: 'DialogContent.onInteractOutside', initial: false, advanced: true },
} as const

export const presets = [
  { label: '仅底部操作', values: { showCloseButton: false } },
  { label: '非模态编辑', values: { title: '修改作者名', modal: false } },
] as const

export default function Example(p: Values<typeof controls>) {
  const id = useId()
  const preventOutside = p.preventOutside
  const [name, setName] = useState('编辑部')
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen} modal={p.modal}>
      <Stack direction="row" align="center" justify="center" wrap>
        <Text>{name}</Text>
        <DialogTrigger asChild>
          <Button variant="secondary"><Pencil aria-hidden />{p.title}</Button>
        </DialogTrigger>
      </Stack>
      <DialogContent
        showCloseButton={p.showCloseButton}
        closeLabel={p.closeLabel}
        onInteractOutside={event => {
          if (preventOutside) event.preventDefault()
        }}
      >
        <DialogHeader>
          <DialogTitle>{p.title}</DialogTitle>
          <DialogDescription>{p.description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={event => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setName(String(data.get('name')).trim())
          setOpen(false)
        }}>
          <Stack gap={5}>
            <Stack gap={2}>
              <Label htmlFor={id}>作者名</Label>
              <Input
                id={id}
                name="name"
                defaultValue={name}
                maxLength={12}
                pattern=".*\S.*"
                title="作者名不能只填空格"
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
