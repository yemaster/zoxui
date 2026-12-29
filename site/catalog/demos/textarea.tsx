import { useId, useState } from 'react'
import { Label, Stack, Text, Textarea } from 'zoxui'

export default function TextareaDemo() {
  const id = useId()
  const [notes, setNotes] = useState('小新「你回来啦！」\n美伢「小新，是『我回来啦』！」\n小新「是！你回来了！」')

  return (
    <Stack gap={2} width="full" maxWidth="sm">
      <Stack direction="row" align="center" justify="between">
        <Label htmlFor={id}>《蜡笔小新》对白</Label>
        <Text size="sm" tone="muted">{notes.length} / 120</Text>
      </Stack>
      <Textarea
        id={id}
        rows={4}
        maxLength={120}
        placeholder="输入角色名和台词"
        value={notes}
        onChange={event => setNotes(event.target.value)}
      />
    </Stack>
  )
}
