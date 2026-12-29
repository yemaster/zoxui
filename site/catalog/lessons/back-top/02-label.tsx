// 用文字代替箭头
// 在 `BackTop` 里写上「返回首行」就能替换箭头。`threshold={0}` 让按钮始终可见，`smooth={false}` 让列表直接跳回第一行。
import { BackTop, ScrollArea, Stack, Text } from 'zoxui'

const books = ['雪国', '古都', '千只鹤', '伊豆的舞女', '山音', '花未眠', '岁月']

export default function Example() {
  return (
    <ScrollArea height={152} aria-label="借阅记录"
      floating={<BackTop size="sm" threshold={0} smooth={false} aria-label="返回首行">返回首行</BackTop>}>
      <Stack gap={4}>
        {books.map(title => <Text key={title}>{title}</Text>)}
      </Stack>
    </ScrollArea>
  )
}
