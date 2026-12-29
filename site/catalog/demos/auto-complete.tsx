import { useId } from 'react'
import { AutoComplete, Label, Stack } from 'zoxui'

const films = ['龙猫', '千与千寻', '天空之城', '哈尔的移动城堡', '魔女宅急便']

export default function AutoCompleteDemo() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>想看的电影</Label>
      <AutoComplete id={id} options={films} placeholder="输入片名" />
    </Stack>
  )
}
