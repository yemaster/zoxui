// 竖排选项卡
// 从「账号」向下拖到「存储」，松手后就能查看已用空间。拖动和按 ↓ 都会跳过已停用的「账单」。松手前按 Esc 可以取消。
import { CreditCard, HardDrive, UserRound } from 'lucide-react'
import { Progress, Stack, Tabs, TabsContent, TabsList, TabsTrigger, Text } from 'zoxui'

export default function Example() {
  return (
    <Tabs orientation="vertical" defaultValue="account">
      <TabsList aria-label="个人设置" variant="line">
        <TabsTrigger value="account"><UserRound aria-hidden />账号</TabsTrigger>
        <TabsTrigger value="billing" disabled><CreditCard aria-hidden />账单</TabsTrigger>
        <TabsTrigger value="storage"><HardDrive aria-hidden />存储</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <Stack gap={1}>
          <Text weight="medium" size="sm">个人账号</Text>
          <Text tone="muted" size="sm">已开启云同步</Text>
        </Stack>
      </TabsContent>
      <TabsContent value="billing">暂无账单</TabsContent>
      <TabsContent value="storage">
        <Stack gap={2}>
          <Text weight="medium" size="sm">已使用 3 GB</Text>
          <Progress value={3} max={10} aria-label="存储空间" />
          <Text tone="muted" size="sm">共 10 GB</Text>
        </Stack>
      </TabsContent>
    </Tabs>
  )
}
