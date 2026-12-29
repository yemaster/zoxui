// 自动分栏
// `minWidth="xs"` 时，每列至少需要 160 像素。加上 `gap={3}` 留出的 12 像素间距，宽度达到 332 像素就能排成两列。
import { Card, CardContent, Grid } from 'zoxui'

export default function Example() {
  return (
    <Grid minWidth="xs" gap={3}>
      {['龙猫', '千与千寻', '天空之城', '魔女宅急便'].map(title => (
        <Card key={title}><CardContent>{title}</CardContent></Card>
      ))}
    </Grid>
  )
}
