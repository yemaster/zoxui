// 编辑多行台词
// `rows={5}` 给台词留出了五行。还想多写几句，可以用鼠标拖动输入框的右下角，把它拉高。
import { useId } from 'react'
import { Label, Stack, Textarea } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>《灌篮高手》台词摘录</Label>
      <Textarea
        id={id}
        rows={5}
        placeholder="输入角色名和台词"
        defaultValue={'安西教练「现在放弃的话，比赛就提前结束了。」\n三井寿「教练，我想打篮球。」'}
      />
    </Stack>
  )
}
