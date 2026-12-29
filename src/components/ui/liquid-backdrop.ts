// A tiny, detached surface shared by all visible glass. Composite front to back,
// including the glass tint itself. Never copy or read the page as a bitmap.
const width = 5
const height = 3
let context: CanvasRenderingContext2D | null | undefined
const photos = new WeakMap<Element, HTMLImageElement>()

function sampler(doc: Document) {
  const canvas = doc.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (ctx) ctx.globalCompositeOperation = 'destination-over'
  return ctx
}

function backgroundImage(layer: Element, source: string) {
  const url = source.match(/url\("([^"]+)"\)/)?.[1]
  if (!url) return
  let image = photos.get(layer)
  if (image?.src !== url) {
    if (!url.startsWith('data:image/') && new URL(url, layer.baseURI).origin !== layer.ownerDocument.location.origin) return
    image = new Image()
    image.src = url
    photos.set(layer, image)
  }
  return image
}

// Project the central portion of the label onto the original image. The most
// common photo layouts are object-fit: cover and background: center / cover.
function drawPhoto(ctx: CanvasRenderingContext2D, image: HTMLImageElement,
  layer: Element, css: CSSStyleDeclaration, area: DOMRect) {
  if (!image.naturalWidth) return
  const box = layer.getBoundingClientRect()
  const sx = box.width / image.naturalWidth
  const sy = box.height / image.naturalHeight
  const fit = image === layer ? css.objectFit : css.backgroundSize
  const scale = fit === 'cover' ? Math.max(sx, sy) : fit === 'contain' ? Math.min(sx, sy) : 0
  const w = (scale || sx) * image.naturalWidth
  const h = (scale || sy) * image.naturalHeight
  const pos = image === layer ? css.objectPosition : css.backgroundPosition
  const [x, y] = pos.split(' ').map(s => s.endsWith('%') ? parseFloat(s) / 100 : .5)
  const dx = box.x + (box.width - w) * x - area.x
  const dy = box.y + (box.height - h) * y - area.y
  ctx.filter = css.filter
  ctx.drawImage(image, (dx / area.width - .1) * width / .8, (dy / area.height - .2) * height / .6,
    w / area.width * width / .8, h / area.height * height / .6)
  ctx.filter = 'none'
}

const linear = Float32Array.from({ length: 256 }, (_, byte) => {
  const v = byte / 255
  return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
})

function foreground(pixels: Uint8ClampedArray) {
  // Use majority contrast instead of averaging bright highlights into shadows.
  let light = 0
  for (let i = 0; i < pixels.length; i += 4) {
    const l = .2126 * linear[pixels[i]] + .7152 * linear[pixels[i + 1]] + .0722 * linear[pixels[i + 2]]
    // At L = sqrt(1.05 * .05) - .05 black and white have equal contrast.
    light += l < .17913 ? 1 : -1
    if (Math.abs(light) > width * height - 1 - i / 4) break
  }
  return light > 0 ? 'light' : 'dark'
}

export function readBackdrop(node: HTMLElement, sources: Set<Element>) {
  const surface = getComputedStyle(node)
  if (surface.backdropFilter === 'none') return
  const area = node.getBoundingClientRect()
  if (!(area.width * area.height)) return
  const root = node.getRootNode() as Document | ShadowRoot
  const layers = root.elementsFromPoint(area.x + area.width / 2, area.y + area.height / 2)
  const start = layers.indexOf(node)
  if (start < 0) return
  const ctx = context ??= sampler(node.ownerDocument)
  if (!ctx) return
  // A displacement filter has no visible effect over a uniform fill.
  // Retain it over images, gradients and overlapping elements.
  let detailed = false
  ctx.clearRect(0, 0, width, height)
  for (let i = start; i < layers.length; i++) {
    const layer = layers[i]
    const css = layer === node ? surface : getComputedStyle(layer)
    sources.add(layer)
    const background = css.backgroundImage
    detailed ||= background !== 'none' || !layer.contains(node)
    const photo = layer.localName === 'img' ? layer as HTMLImageElement :
      background !== 'none' && backgroundImage(layer, background)
    if (photo) {
      if (!photo.complete) sources.add(photo)
      else drawPhoto(ctx, photo, layer, css, area)
    } else if (background !== 'none') {
      // Estimate the dominant tone of common gradients from resolved stops.
      const stops = background.match(/rgba?\([^)]+\)/g)
      if (stops?.[1]) {
        const gradient = ctx.createLinearGradient(0, 0, width, 0)
        stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color))
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, width, height)
      }
    }
    const color = css.backgroundColor
    if (color === 'rgba(0, 0, 0, 0)') continue
    ctx.fillStyle = color
    ctx.fillRect(0, 0, width, height)
    if (color.startsWith('rgb(')) break
  }
  // A transparent document uses the canvas color of the active scheme.
  ctx.fillStyle = surface.colorScheme === 'dark' ? '#101012' : 'white'
  ctx.fillRect(0, 0, width, height)
  let ink
  try {
    ink = foreground(ctx.getImageData(0, 0, width, height).data)
  } catch {
    // A cross-origin photo can taint this canvas. Drop it before the next read.
    context = undefined
  }
  return { ink, detailed }
}
