import { useId, useState } from 'react'
import { Button, Popover, PopoverContent, PopoverTitle, PopoverTrigger, Slider, Stack } from 'zoxui'

export default function PopoverDemo() {
  const id = useId()
  const [value, setValue] = useState([75])

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">图片缩放 {value[0]}%</Button>
      </PopoverTrigger>
      <PopoverContent aria-labelledby={id}>
        <Stack gap={4}>
          <PopoverTitle id={id}>图片缩放比例</PopoverTitle>
          <Slider
            aria-label="图片缩放比例（百分比）"
            min={25}
            max={200}
            step={5}
            value={value}
            onValueChange={setValue}
          />
        </Stack>
      </PopoverContent>
    </Popover>
  )
}
