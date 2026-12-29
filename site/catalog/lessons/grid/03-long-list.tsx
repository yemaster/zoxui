// 长列表
// React 会挂载所有卡片。设置 `estimatedItemHeight={64}` 后，浏览器会为屏幕外的每张卡片先留出 64 像素的高度，等你滚动到附近再排版。
import { Card, CardContent, Grid, Text } from 'zoxui'

const episodes = Array.from({ length: 12 }, (_, i) => i + 1)

export default function Example() {
  return (
    <Grid minWidth="xs" gap={3} estimatedItemHeight={64}>
      {episodes.map(episode => (
        <Card key={episode}>
          <CardContent><Text>第 {episode} 集</Text></CardContent>
        </Card>
      ))}
    </Grid>
  )
}
