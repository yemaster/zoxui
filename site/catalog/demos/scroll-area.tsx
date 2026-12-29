import { ScrollArea, Scrollbar, Stack, Text } from 'zoxui'

const lines = [
  '《冰菓》「我很好奇！」',
  '《名侦探柯南》「真相永远只有一个！」',
  '《灌篮高手》「教练，我想打篮球。」',
  '《海贼王》「我是要成为海贼王的男人！」',
  '《火影忍者》「说到做到，就是我的忍道！」',
  '《新世纪福音战士》「不能逃避。」',
]

export default function ScrollAreaDemo() {
  return (
    <ScrollArea height={156} variant="inset" aria-label="收藏的动画台词"
      scrollbar={<Scrollbar visibility="always" />}>
      <Stack gap={4}>
        {lines.map(line => <Text key={line}>{line}</Text>)}
      </Stack>
    </ScrollArea>
  )
}
