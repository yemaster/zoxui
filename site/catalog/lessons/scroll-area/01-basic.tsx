// 自绘滚动条
// 拖动右侧滑块浏览片单，放在 `header` 里的标题会留在原位。去掉 `visibility="always"`，滚动条就会自动隐藏。
import { ScrollArea, Scrollbar, Stack, Text } from 'zoxui'

const films = ['夏日大作战', '穿越时空的少女', '狼的孩子雨和雪', '怪物之子', '未来的未来', '龙与雀斑公主']

export default function Example() {
  return (
    <ScrollArea height={148} variant="inset" aria-label="细田守作品"
      scrollbar={<Scrollbar visibility="always" />}
      header={<Text weight="semibold">细田守作品</Text>}>
      <Stack gap={4}>
        {films.map(title => <Text key={title}>{title}</Text>)}
      </Stack>
    </ScrollArea>
  )
}
