// 增减票数
// 用 `min` 和 `max` 把票数限制在 1 到 6 张。点击加减按钮或按上下方向键，每次调整一张。
import { useId } from 'react'
import { Label, NumberInput, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>电影票（1 到 6 张）</Label>
      <NumberInput id={id} min={1} max={6} defaultValue={2} />
    </Stack>
  )
}
