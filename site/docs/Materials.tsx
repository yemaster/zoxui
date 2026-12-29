import { useState } from 'react'
import { Card, CardContent, Slider, Stack, Tabs, TabsContent, TabsList, TabsTrigger, Text } from 'zoxui'
import { siteUrl } from '../app/router'
import { useContentTransition } from '../../src/components/foundations/use-content-transition'

const samples = (
  <div className="material-pair">
    <Card variant="glass"><CardContent><Text weight="medium">毛玻璃</Text></CardContent></Card>
    <Card variant="liquid"><CardContent><Text weight="medium">液态玻璃</Text></CardContent></Card>
  </div>
)

// Keep live brightness updates local to the photo and its slider.
function Scene({ backdrop }: { backdrop: string }) {
  const [brightness, setBrightness] = useState(100)
  const scene = useContentTransition(backdrop)
  const photo = backdrop === 'photo'
  return (
    <Stack width="full">
      <div className={`material-scene material-${backdrop}`} ref={scene}>
        {photo && (
          <img src={siteUrl('/daybreak.webp')} alt="" width="1672" height="941" loading="lazy"
            style={{ filter: `brightness(${brightness}%)` }} />
        )}
        {samples}
      </div>
      {photo && (
        <Stack className="material-range" direction="row" align="center" gap={4}>
          <Text size="sm">背景亮度</Text>
          <Slider aria-label="背景亮度" min={15} max={160} value={[brightness]}
            onValueChange={([value]) => setBrightness(value)} aria-valuetext={brightness + '%'} />
          <Text size="sm" tone="muted">{brightness}%</Text>
        </Stack>
      )}
    </Stack>
  )
}

export function Materials() {
  const [backdrop, setBackdrop] = useState('photo')
  return (
    <Tabs value={backdrop} onValueChange={setBackdrop} animateContent={false}>
      <TabsList aria-label="预览背景" size="sm">
        <TabsTrigger value="photo">照片</TabsTrigger>
        <TabsTrigger value="white">纯白</TabsTrigger>
        <TabsTrigger value="gray">浅灰</TabsTrigger>
        <TabsTrigger value="dark">深色</TabsTrigger>
      </TabsList>
      <TabsContent value={backdrop}>
        <Scene backdrop={backdrop} />
      </TabsContent>
    </Tabs>
  )
}
