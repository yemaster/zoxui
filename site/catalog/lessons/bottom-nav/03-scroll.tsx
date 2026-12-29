// 放在列表下方
// 用 `inline` 给底栏留出一行，滚动到最后一条时也能看清全文。这里关闭了拖动，点击栏目即可切换。
import { useState } from 'react'
import { Archive, Inbox, Star } from 'lucide-react'
import { BottomNav, ScrollArea, Stack, Text } from 'zoxui'

const folders = [
  { label: '收件箱', icon: <Inbox aria-hidden />, messages: ['封面选哪张？', '样书寄出了', '校对清单', '周末的签售会', '新书分享会场地确认'] },
  { label: '星标', icon: <Star aria-hidden />, messages: ['样书寄出了', '周末的签售会'] },
  { label: '归档', icon: <Archive aria-hidden />, messages: ['摄影展邀请函', '海报已送印'] },
]

export default function Example() {
  const [current, setCurrent] = useState(0)
  const items = folders.map(({ label, icon }, i) => ({
    label, icon, active: current === i, onClick: () => setCurrent(i),
  }))
  return (
    <Stack width="full" maxWidth="md" gap={4}>
      <ScrollArea height={120} aria-label={folders[current].label}>
        <Stack gap={3} role="status">
          {folders[current].messages.map(message => <Text key={message}>{message}</Text>)}
        </Stack>
      </ScrollArea>
      <BottomNav items={items} position="inline" variant="solid" draggable={false} aria-label="邮箱" />
    </Stack>
  )
}
