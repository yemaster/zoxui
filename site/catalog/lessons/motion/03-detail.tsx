// 从片单打开详情
// 选一部动画，台词会从点按的位置展开。点击「返回片单」或按 Esc，焦点会回到刚才选的那一行。
import { ArrowLeft, ChevronRight, Film } from 'lucide-react'
import { Button, Card, CardContent, Grid, Stack, Text, usePageTransition } from 'zoxui'

const shows = [
  { title: '名侦探柯南', name: '江户川柯南', line: '真相永远只有一个！' },
  { title: '海贼王', name: '蒙奇·D·路飞', line: '我是要成为海贼王的男人！' },
  { title: '灌篮高手', name: '三井寿', line: '教练，我想打篮球。' },
]

export default function Example() {
  const { item, open, back, list, detail } = usePageTransition<typeof shows[number]>()

  return (
    <Stack width="full" maxWidth="md">
      <Grid>
        <Stack {...list} gap={3} align="start">
          {shows.map(show => (
            <Button key={show.title} variant="ghost" size="lg" onClick={event => open(show, event.currentTarget)}>
              <Film aria-hidden size={18} />{show.title}<ChevronRight aria-hidden size={16} />
            </Button>
          ))}
        </Stack>
        {item && (
          <Card {...detail} variant="flat" role="region" aria-label={item.title}>
            <CardContent>
              <Stack gap={3} align="start">
                <Button variant="ghost" size="sm" onClick={back}>
                  <ArrowLeft aria-hidden size={16} />返回片单
                </Button>
                <Stack gap={1}>
                  <Text size="lg" weight="medium">「{item.line}」</Text>
                  <Text size="sm" tone="muted">《{item.title}》{item.name}</Text>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Grid>
    </Stack>
  )
}
