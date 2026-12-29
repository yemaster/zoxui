// 悬浮选项卡
// `floating` 让三个地点共用一块悬浮底板。在「外观」里打开「液态玻璃」，再按住「诹访湖」，可以看到边缘折射的照片。
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'zoxui'

export default function Example() {
  return (
    <Tabs defaultValue="lake">
      <TabsList floating grow size="sm" variant="line" aria-label="拍摄地点">
        <TabsTrigger value="lake">诹访湖</TabsTrigger>
        <TabsTrigger value="beach">七里滨</TabsTrigger>
        <TabsTrigger value="hill">上高地</TabsTrigger>
      </TabsList>
      <TabsContent value="lake">湖畔日出 · 12 张照片</TabsContent>
      <TabsContent value="beach">午后海岸 · 28 张照片</TabsContent>
      <TabsContent value="hill">山间暮色 · 9 张照片</TabsContent>
    </Tabs>
  )
}
