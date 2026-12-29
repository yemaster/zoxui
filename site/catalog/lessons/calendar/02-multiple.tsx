// 选择多个工作日
// 用 `disabled` 排除周末，用 `max={3}` 限制天数。选满 3 天后再点另一个工作日，就会从这一天重新选。
import { useState } from 'react'
import { Calendar, Stack, Text } from 'zoxui'

const weekends = { dayOfWeek: [0, 6] }

export default function Example() {
  const [dates, setDates] = useState<Date[]>()
  return (
    <Stack width="full">
      <Calendar
        mode="multiple"
        selected={dates}
        onSelect={setDates}
        max={3}
        disabled={weekends}
      />
      <Text size="sm" tone="muted" role="status">已选 {dates?.length ?? 0} / 3 天</Text>
    </Stack>
  )
}
