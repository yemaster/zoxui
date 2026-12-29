// 横向滚动
// 设置 `orientation="horizontal"` 后，滚动条会出现在标签下方。按 Tab 进入滚动区域后，也可以用左右方向键浏览。
import { Badge, ScrollArea, Scrollbar, Stack } from 'zoxui'

const tags = ['龙猫', '天空之城', '魔女宅急便', '红猪', '侧耳倾听', '幽灵公主', '千与千寻', '猫的报恩', '哈尔的移动城堡', '悬崖上的金鱼姬', '借东西的小人阿莉埃蒂', '起风了']

export default function Example() {
  return (
    <Stack width="full" maxWidth="md">
      <ScrollArea orientation="horizontal" variant="inset" aria-label="吉卜力电影片单"
        scrollbar={<Scrollbar visibility="always" />}>
        <Stack direction="row" gap={2}>
          {tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
        </Stack>
      </ScrollArea>
    </Stack>
  )
}
