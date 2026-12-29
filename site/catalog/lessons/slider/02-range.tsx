// 设置价格范围
// 设置 `step={5}` 后，每次调价 5 元。再设置 `minStepsBetweenThumbs={2}`，最低价和最高价就得相差至少 10 元。
import { useState } from 'react'
import { Slider, Stack, Text } from 'zoxui'

export default function Example() {
  const [price, setPrice] = useState([30, 80])
  return (
    <Stack width="full" gap={2}>
      <Text size="sm">价格 {price[0]} 至 {price[1]} 元</Text>
      <Slider
        thumbLabels={['最低价（元）', '最高价（元）']}
        value={price}
        onValueChange={setPrice}
        step={5}
        minStepsBetweenThumbs={2}
        preserveThumbOrder
      />
    </Stack>
  )
}
