import { BackTop, ScrollArea, Stack, Text } from 'zoxui'

const titles = ['龙猫', '天空之城', '侧耳倾听', '千与千寻', '猫的报恩', '幽灵公主', '红猪']

export default function BackTopDemo() {
  return (
    <ScrollArea height={144} aria-label="收藏的影片" variant="inset"
      floating={<BackTop threshold={0} variant="default" />}>
      <Stack gap={4}>
        {titles.map(title => <Text key={title}>{title}</Text>)}
      </Stack>
    </ScrollArea>
  )
}
