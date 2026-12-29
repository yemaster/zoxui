import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Toolbar, ToolbarButton } from 'zoxui'

export default function ToolbarDemo() {
  const [zoom, setZoom] = useState(100)

  return (
    <Toolbar aria-label="画布缩放">
      <ToolbarButton aria-label="缩小" disabled={zoom <= 50} onClick={() => setZoom(zoom - 25)}>
        <Minus />
      </ToolbarButton>
      <ToolbarButton size="sm" aria-label={`当前 ${zoom}%，重置缩放`} onClick={() => setZoom(100)}>
        {zoom}%
      </ToolbarButton>
      <ToolbarButton aria-label="放大" disabled={zoom >= 200} onClick={() => setZoom(zoom + 25)}>
        <Plus />
      </ToolbarButton>
    </Toolbar>
  )
}
