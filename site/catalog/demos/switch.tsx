import { useId, useState } from 'react'
import { Label, Stack, Switch } from 'zoxui'

export default function SwitchDemo() {
  const id = useId()
  const [enabled, setEnabled] = useState(true)

  return (
    <Stack width="full" maxWidth="xs" gap={4}>
      <Stack direction="row" align="center" justify="between">
        <Label htmlFor={id}>消息提醒</Label>
        <Switch id={id} checked={enabled} onCheckedChange={setEnabled} />
      </Stack>
      <Stack direction="row" align="center" justify="between">
        <Label htmlFor={id + '-sound'}>提示音</Label>
        <Switch id={id + '-sound'} disabled={!enabled} />
      </Stack>
    </Stack>
  )
}
