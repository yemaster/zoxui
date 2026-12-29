// 自动换行
// 用 `maxWidth` 限制一行的宽度。开启 `wrap` 后，排不下的片名会移到下一行。
import { Badge, Stack } from 'zoxui'

export default function Example() {
  return (
    <Stack direction="row" maxWidth="xs" gap={2} wrap>
      {['名侦探柯南', '灌篮高手', '火影忍者', '海贼王', '冰菓'].map(tag => (
        <Badge key={tag} variant="secondary">{tag}</Badge>
      ))}
    </Stack>
  )
}
