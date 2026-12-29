// 标出例会日期
// 把例会日期或每周三这样的规则传给 `modifiers.marked`。日历下方也写明了例会时间，方便读屏软件朗读。
import { Calendar, Stack, Text } from 'zoxui'

const meetings = { marked: { dayOfWeek: 3 } }

export default function Example() {
  return (
    <Stack width="full">
      <Calendar mode="single" modifiers={meetings} />
      <Text size="sm" tone="muted">每周三有例会</Text>
    </Stack>
  )
}
