// 显示剩余字数
// 这里用 `maxLength` 把台词限制在 60 个字符以内。编辑时，下方会显示还可以输入多少个字符。
import { useId, useState } from 'react'
import { Label, Stack, Text, Textarea } from 'zoxui'

const limit = 60

export default function Example() {
  const id = useId()
  const [text, setText] = useState('说到做到，就是我的忍道！')

  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>《火影忍者》漩涡鸣人</Label>
      <Textarea
        id={id}
        aria-describedby={id + '-limit'}
        maxLength={limit}
        value={text}
        onChange={event => setText(event.currentTarget.value)}
      />
      <Text id={id + '-limit'} size="sm" tone="muted">
        剩余 {limit - text.length} / {limit}
      </Text>
    </Stack>
  )
}
