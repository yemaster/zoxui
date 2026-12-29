// 快速选中今天
// 点击「今天」，日期框会填入当天的日期。用 `value` 和 `onValueChange` 让按钮和日期框都能修改记账日期。
import { useId, useState } from 'react'
import { Button, DatePicker, Label, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  const [date, setDate] = useState<Date | null>(null)
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>记账日期</Label>
      <Stack direction="row" align="center" gap={2}>
        <DatePicker id={id} value={date} onValueChange={setDate} />
        <Button variant="secondary" onClick={() => setDate(new Date())}>今天</Button>
      </Stack>
    </Stack>
  )
}
