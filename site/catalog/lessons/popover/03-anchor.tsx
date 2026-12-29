// 让气泡对齐输入框
// 用 `PopoverAnchor` 包住输入框和右侧按钮。点击按钮时，城市列表会从输入框的左边缘开始显示。
import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  Button, Input, Label, Popover, PopoverAnchor, PopoverClose,
  PopoverContent, PopoverTitle, PopoverTrigger, Stack,
} from 'zoxui'

const cities = ['杭州', '上海', '苏州']

export default function Example() {
  const id = useId()
  const [city, setCity] = useState('')

  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>目的地</Label>
      <Popover>
        <PopoverAnchor asChild>
          <Stack direction="row" gap={2}>
            <Input id={id} value={city} onChange={event => setCity(event.target.value)} />
            <PopoverTrigger asChild>
              <Button variant="secondary" size="icon" aria-label="选择城市">
                <ChevronDown aria-hidden />
              </Button>
            </PopoverTrigger>
          </Stack>
        </PopoverAnchor>
        <PopoverContent align="start" aria-labelledby={id + '-title'}>
          <Stack gap={3}>
            <PopoverTitle id={id + '-title'}>常用城市</PopoverTitle>
            <Stack direction="row" gap={2} wrap>
              {cities.map(name => (
                <PopoverClose key={name} asChild>
                  <Button variant="secondary" size="sm" onClick={() => setCity(name)}>{name}</Button>
                </PopoverClose>
              ))}
            </Stack>
          </Stack>
        </PopoverContent>
      </Popover>
    </Stack>
  )
}
