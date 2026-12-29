import { useState } from 'react'
import { Check, RotateCw } from 'lucide-react'
import { Badge, Button, Motion, Stack, Tabs, TabsList, TabsTrigger, TabsContent } from 'zoxui'

const effects = { fade: '淡入', 'slide-up': '上移', scale: '缩放', 'slide-in': '滑入' }

export default function MotionDemo() {
  const [play, setPlay] = useState(0)

  return (
    <Tabs defaultValue="fade" animateContent={false}>
      <TabsList aria-label="进场动效" size="sm">
        {Object.entries(effects).map(([id, label]) => (
          <TabsTrigger key={id} value={id}>{label}</TabsTrigger>
        ))}
      </TabsList>
      {(Object.keys(effects) as (keyof typeof effects)[]).map(effect => (
        <TabsContent key={effect} value={effect}>
          <Stack direction="row" align="center" justify="between">
            <Motion key={play} effect={effect}>
              <Badge variant="success"><Check />已保存</Badge>
            </Motion>
            <Button size="icon-sm" variant="ghost" onClick={() => setPlay(play + 1)} aria-label="重播">
              <RotateCw />
            </Button>
          </Stack>
        </TabsContent>
      ))}
    </Tabs>
  )
}
