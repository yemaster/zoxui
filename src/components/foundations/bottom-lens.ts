import { attachLens } from './lens.js'

// Model a rounded rim. The two channels encode the inward normal, with
// neutral displacement through the clear centre. Never sample page pixels.
function capsule(doc: Document, width: number, height: number) {
  const canvas = doc.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return
  const map = context.createImageData(width, height)
  const radius = Math.min(width, height) / 2
  const rim = Math.min(12, radius)
  for (let y = 0, i = 0; y < height; y++) {
    const dy = y + .5 - height / 2
    for (let x = .5; x < width; x++) {
      const dx = x - Math.max(radius, Math.min(width - radius, x))
      const r = Math.sqrt(dx * dx + dy * dy)
      const depth = Math.min(1, (radius - r) / rim)
      const k = r && 127 * (1 - Math.max(0, depth)) ** 2 / r
      map.data[i++] = 128 - dx * k
      map.data[i++] = 128 - dy * k
      map.data[i++] = 0
      map.data[i++] = 255
    }
  }
  context.putImageData(map, 0, 0)
  return canvas.toDataURL()
}

// Cache just the last size, including across changes in refraction strength.
let cached: { width: number; height: number; map?: string } | undefined
export function attachBottomLens(node: HTMLElement, w: number, h: number, distance: number) {
  const width = Math.round(w)
  const height = Math.round(h)
  if (!width || !height) return
  if (cached?.width !== width || cached.height !== height) {
    cached = { width, height, map: capsule(node.ownerDocument, width, height) }
  }
  return attachLens(node, distance, cached.map)
}
