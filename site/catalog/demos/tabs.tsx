import { Tabs, TabsContent, TabsList, TabsTrigger, Text } from 'zoxui'

export default function TabsDemo() {
  return (
    <Tabs defaultValue="mac">
      <TabsList aria-label="操作系统">
        <TabsTrigger value="mac">macOS</TabsTrigger>
        <TabsTrigger value="win">Windows</TabsTrigger>
      </TabsList>
      <TabsContent value="mac">
        <Text size="sm">按 Command + F 查找文字</Text>
      </TabsContent>
      <TabsContent value="win">
        <Text size="sm">按 Ctrl + F 查找文字</Text>
      </TabsContent>
    </Tabs>
  )
}
