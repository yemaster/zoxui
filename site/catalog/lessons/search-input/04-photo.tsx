// 搜索相册里的照片
// 输入「雪山」就能找到昨天拍的日出。只给卡片设置 `blur`，搜索框和结果列表的文字会随背景明暗变色。
import { useId } from 'react'
import { MountainSnow, Sailboat, Trees } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, SearchList, Stack } from 'zoxui'

const photos = [
  { label: '湖上的白帆', description: '今天', icon: Sailboat },
  { label: '雪山日出', description: '昨天', icon: MountainSnow },
  { label: '湖边的松林', description: '上周', icon: Trees },
]

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="sm">
      <Card variant="liquid" blur={18} tint={46}>
        <CardHeader>
          <CardTitle id={id}>旅行相册</CardTitle>
        </CardHeader>
        <CardContent>
          <SearchList aria-labelledby={id} items={photos} placeholder="搜索照片" />
        </CardContent>
      </Card>
    </Stack>
  )
}
