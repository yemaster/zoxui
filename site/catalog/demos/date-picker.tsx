import { useId } from 'react'
import { DatePicker, Label, Stack } from 'zoxui'

export default function DatePickerDemo() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="sm" gap={2}>
      <Label htmlFor={id}>预约日期</Label>
      <DatePicker id={id} placeholder="选择工作日" disabledDates={{ dayOfWeek: [0, 6] }} />
    </Stack>
  )
}
