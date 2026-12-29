// 预填台词
// 用 `defaultValue` 填入三井寿的台词。你可以直接在输入框里修改这句话。
import { useId } from 'react'
import { Input, Label, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack gap={2} width="full">
      <Label htmlFor={id}>《灌篮高手》三井寿</Label>
      <Input id={id} defaultValue="教练，我想打篮球。" />
    </Stack>
  )
}
