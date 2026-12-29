// 切换台词语言
// 给标签和对应的 `TabsContent` 设相同的 `value`。按住「中文」，底板会放大。拖到「日语」再松手，就能看到柯南的原话。
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'zoxui'

export default function Example() {
  return (
    <Tabs defaultValue="zh">
      <TabsList aria-label="江户川柯南的台词语言">
        <TabsTrigger value="zh">中文</TabsTrigger>
        <TabsTrigger value="ja">日语</TabsTrigger>
      </TabsList>
      <TabsContent value="zh">「真相永远只有一个！」</TabsContent>
      <TabsContent value="ja">「真実はいつもひとつ！」</TabsContent>
    </Tabs>
  )
}
