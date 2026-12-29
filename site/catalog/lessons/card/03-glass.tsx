// 毛玻璃
// 用 `variant="glass"` 模糊卡片背后的照片。`blur` 越大，照片越模糊。`tint` 越大，卡片底色越不透明。
import { Card, CardDescription, CardHeader, CardTitle } from 'zoxui'

export default function Example() {
  return (
    <Card variant="glass" blur={22} tint={73}>
      <CardHeader>
        <CardTitle>海贼王 · 路飞</CardTitle>
        <CardDescription>「我是要成为海贼王的男人！」</CardDescription>
      </CardHeader>
    </Card>
  )
}
