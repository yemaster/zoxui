// 切换时保留输入
// 输入「真相」，再从「本集」切换到「全剧」。两个选项共用一个输入框，关键词会保留下来。
import { useId, useState } from 'react'
import { Input, Label, Stack, Tabs, TabsContent, TabsList, TabsTrigger } from 'zoxui'

export default function Example() {
  const id = useId()
  const [scope, setScope] = useState('episode')

  return (
    <Tabs animateContent={false} value={scope} onValueChange={setScope}>
      <TabsList aria-label="搜索范围" size="sm" grow>
        <TabsTrigger value="episode">本集</TabsTrigger>
        <TabsTrigger value="series">全剧</TabsTrigger>
      </TabsList>
      <TabsContent value={scope}>
        <Stack gap={2}>
          <Label htmlFor={id}>{scope === 'episode' ? '查找本集台词' : '查找全剧台词'}</Label>
          <Input id={id} type="search" placeholder="输入台词里的关键词" />
        </Stack>
      </TabsContent>
    </Tabs>
  )
}
