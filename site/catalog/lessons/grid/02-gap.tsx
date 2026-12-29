// 调整卡片间距
// 打开「紧凑排列」后，`gap` 从 6 变成 2，行间距和列间距都会缩小。
import { useState } from 'react'
import { Card, CardContent, Grid, Label, Stack, Switch } from 'zoxui'

export default function Example() {
  const [compact, setCompact] = useState(false)

  return (
    <Stack width="full" gap={4}>
      <Label>
        <Switch checked={compact} onCheckedChange={setCompact} />
        紧凑排列
      </Label>
      <Grid minWidth="xs" gap={compact ? 2 : 6}>
        {['杭州', '宁波', '绍兴', '湖州'].map(city => (
          <Card variant="flat" key={city}><CardContent>{city}</CardContent></Card>
        ))}
      </Grid>
    </Stack>
  )
}
