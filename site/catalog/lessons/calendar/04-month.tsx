// 返回本月
// 翻到其他月份后，点击「返回本月」。按钮只会改变 `month`，之前选好的日期仍会保留。
import { useState } from 'react'
import { Button, Calendar, Stack } from 'zoxui'

export default function Example() {
  const [today] = useState(() => new Date())
  const [month, setMonth] = useState(today)
  const current = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth()
  return (
    <Stack width="full" align="center">
      <Calendar
        mode="single"
        month={month}
        onMonthChange={setMonth}
        fixedWeeks
      />
      <Button size="sm" variant="secondary" disabled={current} onClick={() => setMonth(today)}>
        返回本月
      </Button>
    </Stack>
  )
}
