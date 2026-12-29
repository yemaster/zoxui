import { useState } from 'react'
import { Calendar, Stack } from 'zoxui'

export default function CalendarDemo() {
  const [date, setDate] = useState<Date | undefined>(() => new Date())

  return (
    <Stack width="full" maxWidth="sm">
      <Calendar mode="single" selected={date} onSelect={setDate} />
    </Stack>
  )
}
