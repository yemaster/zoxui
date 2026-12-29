// 按回车确认切换
// 设置 `activationMode="manual"` 后，按方向键只会移动焦点。按回车或空格才会切换内容。
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'zoxui'

export default function Example() {
  return (
    <Tabs activationMode="manual" defaultValue="all">
      <TabsList variant="line" aria-label="文件范围">
        <TabsTrigger value="all">全部</TabsTrigger>
        <TabsTrigger value="shared">与我共享</TabsTrigger>
        <TabsTrigger value="starred">星标</TabsTrigger>
      </TabsList>
      <TabsContent value="all">共 36 个文件</TabsContent>
      <TabsContent value="shared">8 个共享文件</TabsContent>
      <TabsContent value="starred">3 个星标文件</TabsContent>
    </Tabs>
  )
}
