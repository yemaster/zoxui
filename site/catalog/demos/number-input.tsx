import { useId } from 'react'
import { Label, NumberInput, Stack } from 'zoxui'

export default function NumberInputDemo() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>观影人数</Label>
      <NumberInput id={id} min={1} max={8} defaultValue={2} />
    </Stack>
  )
}
