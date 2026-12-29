// 检查评分范围
// 用 `controls={false}` 隐藏加减按钮。输入评分后，可以通过 `validity` 检查分数是否在 0 到 10 之间。
import { useId, useState } from 'react'
import { Label, NumberInput, Stack, Text } from 'zoxui'

export default function Example() {
  const id = useId()
  const [invalid, setInvalid] = useState(false)
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>影片评分</Label>
      <NumberInput
        id={id} min={0} max={10} step="any" controls={false}
        aria-invalid={invalid} aria-describedby={id + '-range'}
        onChange={event => setInvalid(!event.currentTarget.validity.valid)}
      />
      <Text id={id + '-range'} role="status" size="sm" tone={invalid ? 'destructive' : 'muted'}>
        {invalid ? '请填写 0 到 10 之间的分数' : '0 到 10 分，可以填小数'}
      </Text>
    </Stack>
  )
}
