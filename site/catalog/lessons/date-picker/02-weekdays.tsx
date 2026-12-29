// 只在工作日预约
// 用 `disabledDates` 排除周六和周日。这里的日期规则和 `Calendar` 的 `disabled` 相同。
import { useId } from 'react'
import { DatePicker, Label, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>到店日期</Label>
      <DatePicker id={id} disabledDates={{ dayOfWeek: [0, 6] }} placeholder="周一至周五" />
    </Stack>
  )
}
