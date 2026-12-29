import { Folder } from 'lucide-react'
import { Grid, Stack, Text } from 'zoxui'

export default function GridDemo() {
  return (
    <Grid minWidth="xs" gap={4}>
      {['分镜草图', '角色设定', '场景原画'].map((name, index) => (
        <Stack key={name} direction="row" align="center">
          <Text tone="primary"><Folder aria-hidden /></Text>
          <Stack gap={1}>
            <Text size="sm" weight="medium">{name}</Text>
            <Text size="xs" tone="muted">{[8, 3, 12][index]} 个文件</Text>
          </Stack>
        </Stack>
      ))}
    </Grid>
  )
}
