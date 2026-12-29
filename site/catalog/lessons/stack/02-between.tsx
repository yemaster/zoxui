// 两端对齐
// 用 `justify="between"` 把文字和开关放在一行的两端，再用 `align="center"` 让它们上下居中。
import { useId } from 'react'
import { Label, Stack, Switch } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack direction="row" width="full" justify="between" align="center">
      <Label htmlFor={id}>开播前提醒我</Label>
      <Switch id={id} defaultChecked />
    </Stack>
  )
}
