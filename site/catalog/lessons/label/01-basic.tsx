// 点击标签开始输入
// 把 `htmlFor` 设为输入框的 `id`。点击「柯南的台词」就能直接编辑下面的文字。
import { useId } from 'react'
import { Input, Label, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>柯南的台词</Label>
      <Input id={id} defaultValue="我叫江户川柯南，是个侦探。" />
    </Stack>
  )
}
