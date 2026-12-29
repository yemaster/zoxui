import { memo, useCallback, useId, useState } from 'react'
import { Download, Heart, Maximize2, RotateCcw, Sun } from 'lucide-react'
import {
  Button, Card, Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, Label, Slider,
  Stack, Switch, Tabs, TabsContent, TabsList, TabsTrigger, Toolbar, ToolbarButton,
} from 'zoxui'
import { siteUrl } from '../app/router'

// Matching filter lists interpolate without flashing between two non-default tones.
const tones = [
  { label: '自然', effect: '' },
  { label: '暖调', effect: 'sepia(.36) saturate(1.24) hue-rotate(-12deg) grayscale(0) contrast(1)' },
  { label: '冷调', effect: 'sepia(0) saturate(1.18) hue-rotate(16deg) grayscale(0) contrast(1.1)' },
  { label: '黑白', effect: 'sepia(0) saturate(1) hue-rotate(0deg) grayscale(1) contrast(1.05)' },
]

const toneList = (
  <TabsList floating aria-label="照片色调" className="tones">
    {tones.map(({ label }, i) => <TabsTrigger key={label} value={String(i)}>{label}</TabsTrigger>)}
  </TabsList>
)

const PhotoActions = memo(function PhotoActions({ reset }: { reset: () => void }) {
  const [saved, setSaved] = useState(false)
  return (
    <Toolbar variant="liquid" aria-label="照片操作" className="photo-actions">
      <ToolbarButton size="icon" className="favorite" aria-pressed={saved} title={saved ? '取消收藏' : '收藏照片'}
        aria-label="收藏照片" onClick={() => setSaved(!saved)}>
        <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
      </ToolbarButton>
      <ToolbarButton size="icon" aria-label="还原调整" title="还原调整" onClick={reset}>
        <RotateCcw size={18} />
      </ToolbarButton>
      <DialogTrigger asChild>
        <ToolbarButton size="icon" aria-label="放大查看" title="放大查看"><Maximize2 size={18} /></ToolbarButton>
      </DialogTrigger>
    </Toolbar>
  )
})

export default function Photo() {
  const id = useId()
  const [enhance, setEnhance] = useState(true)
  const [brightness, setBrightness] = useState(100)
  const [tone, setTone] = useState('0')
  const alt = '清晨的雪山和湖心的白帆'
  const filter = `brightness(${brightness}%) saturate(${enhance ? 1.12 : .84}) ${tones[Number(tone)].effect}`

  const reset = useCallback(() => {
    setBrightness(100)
    setEnhance(true)
    setTone('0')
  }, [])

  return (
    <div className="photo" role="group" aria-label="照片调整">
      <Tabs value={tone} onValueChange={setTone} animateContent={false}>
        {toneList}
        <TabsContent value={tone} className="photo-view">
          <img src={siteUrl('/daybreak.webp')} fetchPriority="high" width="1672" height="941" alt={alt} style={{ filter }} />
        </TabsContent>
      </Tabs>
      <Card variant="glass" className="adjustments">
        <Stack gap={3}>
          <Stack direction="row" align="center" gap={3}>
            <Sun size={18} aria-hidden />
            <Slider aria-label="照片亮度" value={[brightness]} min={40} max={140}
              onValueChange={([value]) => setBrightness(value)} />
          </Stack>
          <Stack direction="row" align="center" justify="between">
            <Label htmlFor={id}>增强色彩</Label>
            <Switch id={id} checked={enhance} onCheckedChange={setEnhance} />
          </Stack>
        </Stack>
      </Card>
      <Dialog>
        <PhotoActions reset={reset} />
        <DialogContent className="image-dialog" aria-describedby={undefined}>
          <DialogHeader><DialogTitle>山间晨光</DialogTitle></DialogHeader>
          <img src={siteUrl('/daybreak.webp')} alt={alt} style={{ filter }} width="1672" height="941" />
          <Stack direction="row" justify="end">
            <Button asChild variant="secondary"><a download href={siteUrl('/daybreak.webp')}><Download />下载原图</a></Button>
          </Stack>
        </DialogContent>
      </Dialog>
    </div>
  )
}
