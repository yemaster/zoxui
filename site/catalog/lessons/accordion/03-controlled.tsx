// 全部展开或收起
// 按钮和面板共用一份 `value` 列表。手动收起某一项时，`onValueChange` 会收到更新后的列表。
import { useState } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button, Stack } from 'zoxui'

const files = ['分镜稿', '配音表', '台词本']

export default function Example() {
  const [open, setOpen] = useState<string[]>([])
  const all = open.length === files.length

  return (
    <Stack width="full" gap={2}>
      <Button variant="secondary" size="sm" onClick={() => setOpen(all ? [] : files)}>
        {all ? '全部收起' : '全部展开'}
      </Button>
      <Accordion type="multiple" value={open} onValueChange={setOpen}>
        {files.map(name => (
          <AccordionItem key={name} value={name}>
            <AccordionTrigger>{name}</AccordionTrigger>
            <AccordionContent>{name}.pdf</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Stack>
  )
}
