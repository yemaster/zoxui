// 每次调整半小时
// 把 `step` 设为 `0.5` 后，每点一次加减按钮，预约时长就增加或减少半小时。
import { useId } from 'react'
import { Label, NumberInput, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>预约时长（小时）</Label>
      <NumberInput id={id} min={0.5} max={4} step={0.5} defaultValue={1.5} />
    </Stack>
  )
}
