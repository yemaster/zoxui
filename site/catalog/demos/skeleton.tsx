import { useState } from 'react'
import { UserRound } from 'lucide-react'
import { Avatar, AvatarFallback, Label, Motion, Skeleton, Stack, Switch, Text } from 'zoxui'

export default function SkeletonDemo() {
  const [loading, setLoading] = useState(true)

  return (
    <Stack width="full" maxWidth="xs" gap={4}>
      <Label>
        <Switch checked={loading} onCheckedChange={setLoading} />
        显示加载状态
      </Label>
      <Stack aria-busy={loading}>
        {loading ? <Skeleton variant="avatar" lines={2} /> : (
          <Motion duration="fast">
            <Stack direction="row" align="center">
              <Avatar size="lg"><AvatarFallback><UserRound aria-hidden /></AvatarFallback></Avatar>
              <Stack gap={1}>
                <Text weight="medium">岸边露伴</Text>
                <Text size="sm" tone="muted">「但是我拒绝。」</Text>
              </Stack>
            </Stack>
          </Motion>
        )}
      </Stack>
    </Stack>
  )
}
