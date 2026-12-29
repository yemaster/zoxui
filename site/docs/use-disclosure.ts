import { useId, useLayoutEffect, useRef, useState } from 'react'

import { animateFold } from '../../src/components/foundations/fold'

// Code and advanced controls stay mounted only until their exit finishes.
// Closing immediately removes them from focus order, even on a rapid reversal.
export function useDisclosure() {
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'open' | 'closing' | 'closed'>('closed')
  const expanded = state === 'open'
  const mounted = state !== 'closed'

  const animation = useRef<Animation>(undefined)
  useLayoutEffect(() => {
    if (!mounted || !ref.current) return
    animation.current = animateFold(ref.current, expanded, animation.current, () => {
      animation.current?.cancel()
      animation.current = undefined
      if (!expanded) setState('closed')
    })
  }, [expanded, mounted])
  useLayoutEffect(() => () => animation.current?.cancel(), [])

  return {
    expanded, mounted,
    trigger: { 'aria-controls': id, 'aria-expanded': expanded, onClick: () => setState(expanded ? 'closing' : 'open') },
    panel: { id, ref, hidden: !mounted, inert: !expanded },
  }
}
