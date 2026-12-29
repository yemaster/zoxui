// 玻璃上的控件
// 切换「仅查看」和「可编辑」，可以分别设置下载和删除权限。只给卡片加一层玻璃，里面的控件会随背景调整明暗。
import { useId, useState } from 'react'
import {
  Button, Card, CardContent, CardHeader, CardTitle, Input, Label,
  SettingsRow, Stack, Switch, Tabs, TabsContent, TabsList, TabsTrigger,
} from 'zoxui'

const initial = { name: '山间清晨', access: 'view', download: true, remove: false }

export default function Example() {
  const id = useId()
  const [draft, setDraft] = useState(initial)
  const [saved, setSaved] = useState<typeof initial>()

  return (
    <Stack width="full" maxWidth="sm">
      <Card variant="liquid" blur={18} tint={46}>
        <CardHeader><CardTitle>共享相册</CardTitle></CardHeader>
        <CardContent>
          <Stack gap={4}>
            <Stack gap={2}>
              <Label htmlFor={id}>相册名称</Label>
              <Input id={id} value={draft.name}
                onChange={event => setDraft({ ...draft, name: event.currentTarget.value })} />
            </Stack>
            <Tabs value={draft.access} onValueChange={access => setDraft({ ...draft, access })}>
              <TabsList grow aria-label="成员权限">
                <TabsTrigger value="view">仅查看</TabsTrigger>
                <TabsTrigger value="edit">可编辑</TabsTrigger>
              </TabsList>
              <TabsContent value="view">
                <SettingsRow label="允许下载">
                  <Switch checked={draft.download} onCheckedChange={download => setDraft({ ...draft, download })} />
                </SettingsRow>
              </TabsContent>
              <TabsContent value="edit">
                <SettingsRow label="允许删除照片">
                  <Switch checked={draft.remove} onCheckedChange={remove => setDraft({ ...draft, remove })} />
                </SettingsRow>
              </TabsContent>
            </Tabs>
            <Stack direction="row" justify="end" gap={2}>
              <Button variant="secondary" onClick={() => setDraft(initial)}>重置</Button>
              <Button disabled={!draft.name.trim() || saved === draft} onClick={() => setSaved(draft)}>
                {saved === draft ? '已保存' : '保存'}
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
