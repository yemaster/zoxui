// 输入片名
// 把片单传给 `options`。输入「城」可以找到《天空之城》和《哈尔的移动城堡》。片单里没有的电影也能填。
import { useId } from 'react'
import { AutoComplete, Label, Stack } from 'zoxui'

const films = ['龙猫', '千与千寻', '天空之城', '哈尔的移动城堡', '魔女宅急便']

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>想看的电影</Label>
      <AutoComplete id={id} options={films} placeholder="输入片名" />
    </Stack>
  )
}
