// 液态玻璃
// 换成 `variant="liquid"` 后，文字会随背景明暗变色。把 `shine` 设为 `0` 可以关掉边缘高光。
import { Card, CardDescription, CardHeader, CardTitle } from 'zoxui'

export default function Example() {
  return (
    <Card variant="liquid">
      <CardHeader>
        <CardTitle>海贼王 · 路飞</CardTitle>
        <CardDescription>「我是要成为海贼王的男人！」</CardDescription>
      </CardHeader>
    </Card>
  )
}
