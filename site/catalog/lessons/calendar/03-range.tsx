// 选择入住和退房日期
// 先选入住日期，再选退房日期。这里把 `min` 设为 1、`max` 设为 7，最少住 1 晚，最多住 7 晚。
import { Calendar } from 'zoxui'

export default function Example() {
  return <Calendar mode="range" min={1} max={7} />
}
