// 设置提醒时间
// 填 0 表示准时提醒，清空输入框表示不提醒。清空时，`onValueChange` 收到的是 `null`。
import { useId, useState } from 'react'
import { Label, NumberInput, Stack, Text } from 'zoxui'

export default function Example() {
  const id = useId()
  const [minutes, setMinutes] = useState<number | null>(15)
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>提前提醒（分钟）</Label>
      <NumberInput id={id} value={minutes} onValueChange={setMinutes} min={0} step={5} />
      <Text role="status" size="sm" tone="muted">
        {minutes === null ? '不提醒' : minutes === 0 ? '准时提醒' : '提前 ' + minutes + ' 分钟提醒'}
      </Text>
    </Stack>
  )
}
