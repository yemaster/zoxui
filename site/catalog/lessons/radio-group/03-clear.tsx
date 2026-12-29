// 清空选择
// 点击「清空选择」后，`value` 会变成 `null`，两部电影都不再选中。
import { useState } from 'react'
import { Button, Label, RadioGroup, RadioGroupItem, Stack } from 'zoxui'

export default function Example() {
  const [film, setFilm] = useState<string | null>('totoro')
  return (
    <Stack align="start" gap={4}>
      <RadioGroup aria-label="放映影片" value={film} onValueChange={setFilm}>
        <Label><RadioGroupItem value="totoro" />龙猫</Label>
        <Label><RadioGroupItem value="spirited-away" />千与千寻</Label>
      </RadioGroup>
      <Button size="sm" variant="secondary" disabled={!film} onClick={() => setFilm(null)}>
        清空选择
      </Button>
    </Stack>
  )
}
