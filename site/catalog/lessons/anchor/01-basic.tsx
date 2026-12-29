// 文章目录
// 把目录放在 `ScrollArea` 的 `header` 里。点击「退卷」，正文会滚到对应段落，目录留在原处。
import { Anchor, ScrollArea, Stack, Text } from 'zoxui'

const sections = [
  { id: 'film-roll', label: '装卷', note: '把胶卷的片头插进卷片轴，合上后盖，再卷到第一张。' },
  { id: 'film-shoot', label: '拍摄', note: '设好胶卷感光度，半按快门测光，转动对焦环直到画面清晰。' },
  { id: 'film-return', label: '退卷', note: '按下退片钮，缓慢摇动倒片扳手。阻力消失后再打开后盖。' },
]

export default function Example() {
  return (
    <ScrollArea height={140} variant="inset" aria-label="胶片相机入门"
      header={<Anchor items={sections} offset={16} />}>
      <Stack gap={8}>
        {sections.map(({ id, label, note }) => (
          <Stack id={id} key={id} gap={2}>
            <Text weight="semibold">{label}</Text>
            <Text size="sm">{note}</Text>
          </Stack>
        ))}
      </Stack>
    </ScrollArea>
  )
}
