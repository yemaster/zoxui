// R bends the left and right edges only, G the top and bottom. Blur the
// strips into a neutral centre. The SVG fits any surface without layout reads.
let lensMap: string | undefined

function createLens(doc: Document, id: string, distance: number, map?: string) {
  map ??= lensMap ??= 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="#808000"/>
    <g style="filter:blur(2.5px)">
      <rect width="5" height="100%" fill="#ff8000"/>
      <rect x="100%" width="5" height="100%" transform="translate(-5)" fill="#008000"/>
      <rect width="100%" height="5" fill="#80ff00"/>
      <rect y="100%" width="100%" height="5" transform="translate(0 -5)" fill="#800000"/>
    </g>
  </svg>`)
  const svg = (name: string, attrs: Record<string, string>) => {
    const element = doc.createElementNS('http://www.w3.org/2000/svg', name)
    for (const key in attrs) element.setAttribute(key, attrs[key])
    return element
  }
  const node = svg('svg', { display: 'none', 'aria-hidden': 'true' })
  const filter = svg('filter', {
    id, x: '0', y: '0', width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB',
  })
  filter.append(
    svg('feImage', { href: map, preserveAspectRatio: 'none', result: 'lens' }),
    svg('feDisplacementMap', {
      in: 'SourceGraphic', in2: 'lens', xChannelSelector: 'R', yChannelSelector: 'G', scale: String(distance * 2),
    }),
  )
  node.append(filter)
  return { node, url: 'url("#' + id + '")', users: 0 }
}

// A fragment URL is local to a document or shadow root. Share a definition
// across equal strengths and release it as soon as the last surface unmounts.
const roots = /* @__PURE__ */ new WeakMap<Node, Map<number | string, ReturnType<typeof createLens>>>()
let nextId = 0

export function attachLens(node: HTMLElement, distance: number, map?: string) {
  const root = node.getRootNode()
  let lenses = roots.get(root)
  if (!lenses) roots.set(root, lenses = new Map())
  const key = map ? distance + map : distance
  let lens = lenses.get(key)
  if (!lens) {
    const doc = node.ownerDocument
    const scope = root.nodeType === 11 ? root as ShadowRoot : doc
    let id: string
    do { id = 'zx-lens-' + ++nextId } while (scope.getElementById(id))
    lens = createLens(doc, id, distance, map)
    const target = scope === doc ? doc.body : scope
    target.appendChild(lens.node)
    lenses.set(key, lens)
  }
  lens.users++
  node.style.setProperty('--zx-lens', lens.url)
  return () => {
    node.style.removeProperty('--zx-lens')
    if (--lens.users === 0) {
      lens.node.remove()
      lenses.delete(key)
    }
  }
}
