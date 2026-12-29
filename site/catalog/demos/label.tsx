import { useId } from 'react'
import { Input, Label, Stack } from 'zoxui'

export default function LabelDemo() {
  const id = useId()

  return (
    <Stack gap={2} width="full" maxWidth="sm">
      <Label htmlFor={id}>项目名称</Label>
      <Input id={id} name="project" defaultValue="动画电影展" />
    </Stack>
  )
}
