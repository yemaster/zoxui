import { useState } from 'react'
import { Slider, Stack, Text } from 'zoxui'

export default function SliderDemo() {
  const [range, setRange] = useState([20, 80])

  return (
    <Stack width="full" maxWidth="sm" gap={4}>
      <Stack direction="row" justify="between">
        <Text size="sm" weight="medium">片长</Text>
        <Text size="sm" tone="muted">{range[0]} – {range[1]} 分钟</Text>
      </Stack>
      <Slider
        thumbLabels={['最短片长（分钟）', '最长片长（分钟）']}
        value={range}
        onValueChange={setRange}
        max={120}
        step={5}
        minStepsBetweenThumbs={1}
      />
    </Stack>
  )
}
