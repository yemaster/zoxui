import { Anchor, ScrollArea, Stack, Text } from 'zoxui'

const chapters = [
  { id: 'guide-dawn', label: '日出', note: '日出前半小时到观景台，还能拍到山脚下的灯火。' },
  { id: 'guide-day', label: '午后', note: '沿河往上游走，从树荫下拍对岸的浅滩。' },
  { id: 'guide-night', label: '日落', note: '从西门登上城墙，等钟楼的影子落在屋顶上再拍。' },
]

export default function AnchorDemo() {
  return (
    <ScrollArea height={128} variant="inset" aria-label="拍摄地点"
      header={<Anchor items={chapters} offset={16} />}>
      <Stack gap={8}>
        {chapters.map(({ id, label, note }) => (
          <Stack key={id} id={id} gap={2}>
            <Text weight="semibold">{label}</Text>
            <Text size="sm">{note}</Text>
          </Stack>
        ))}
      </Stack>
    </ScrollArea>
  )
}
