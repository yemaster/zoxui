// 滚动后显示按钮
// 在片单里向下滚动 60 像素，就能看到返回按钮。省略 `threshold` 时，默认滚动 200 像素后才显示。
import { BackTop, ScrollArea, Stack, Text } from 'zoxui'

const films = ['天空之城', '龙猫', '魔女宅急便', '红猪', '侧耳倾听', '幽灵公主', '千与千寻', '猫的报恩']

export default function Example() {
  return (
    <ScrollArea height={152} variant="inset" aria-label="待看片单"
      floating={<BackTop threshold={60} variant="default" />}>
      <Stack gap={4}>
        {films.map(title => <Text key={title}>{title}</Text>)}
      </Stack>
    </ScrollArea>
  )
}
