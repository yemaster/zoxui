import { CalendarDays, CalendarPlus, Clock3, MapPin } from 'lucide-react'
import { Button } from 'zoxui/ui/button'
import { Card, CardContent } from 'zoxui/ui/card'
import { Stack } from 'zoxui/ui/stack'
import { Text } from 'zoxui/ui/text'

const meeting = { name: '春季设计评审会', place: '云杉会议室' }
const agenda = [
  { time: '14:00', topic: '首页改版提案', speaker: '林澈' },
  { time: '14:20', topic: '交互原型演示', speaker: '周予安' },
  { time: '14:40', topic: '反馈与讨论', speaker: '全体成员' },
]

const calendar = [
  'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Zox UI//Meeting Example//ZH',
  'BEGIN:VEVENT', 'UID:design-review-20270318@zoxui.example',
  'DTSTAMP:20261229T000000Z', 'DTSTART:20270318T060000Z', 'DTEND:20270318T070000Z',
  'SUMMARY:' + meeting.name, 'LOCATION:' + meeting.place,
  'END:VEVENT', 'END:VCALENDAR', '',
].join('\r\n')

export default function App() {
  return (
    <Stack align="center">
      <Stack width="full" maxWidth="lg">
        <Card variant="flat">
          <CardContent>
            <Stack gap={8}>
              <Stack gap={4}>
                <Stack direction="row" align="center" justify="between" wrap>
                  <Text as="h1" size="2xl" weight="semibold">{meeting.name}</Text>
                  <Button asChild>
                    <a href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendar)}
                      download={meeting.name + '.ics'}>
                      <CalendarPlus aria-hidden />添加到日历
                    </a>
                  </Button>
                </Stack>
                <Stack direction="row" align="center" gap={6} wrap>
                  <Stack direction="row" gap={2} align="center">
                    <CalendarDays size={18} aria-hidden />
                    <Text tone="muted">3 月 18 日（周四）</Text>
                  </Stack>
                  <Stack direction="row" gap={2} align="center">
                    <Clock3 size={18} aria-hidden />
                    <Text tone="muted">14:00 – 15:00</Text>
                  </Stack>
                  <Stack direction="row" gap={2} align="center">
                    <MapPin size={18} aria-hidden />
                    <Text tone="muted">{meeting.place}</Text>
                  </Stack>
                </Stack>
              </Stack>
              <Stack gap={5}>
                <Text as="h2" size="xl" weight="medium">会议议程</Text>
                {agenda.map(({ time, topic, speaker }) => (
                  <Stack key={time} direction="row" align="center" justify="between" wrap>
                    <Stack direction="row" gap={6} align="center">
                      <Text tone="primary" weight="medium">{time}</Text>
                      <Text>{topic}</Text>
                    </Stack>
                    <Text tone="muted">{speaker}</Text>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Stack>
  )
}
