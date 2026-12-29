'use client'

import { createContext, useContext, useRef, type ComponentProps, type ComponentType, type ReactElement, type RefObject } from 'react'
import { Slot, type Dialog } from 'radix-ui'

type Origin = { trigger: RefObject<HTMLButtonElement | null>; modal: boolean }
const Opener = /* @__PURE__ */ createContext<Origin | null>(null)

export function withFocusReturn<P extends { modal?: boolean }>(Root: ComponentType<P>, modal = true) {
  return function Layer(props: P) {
    const trigger = useRef<HTMLButtonElement>(null)
    return <Opener value={{ trigger, modal: props.modal ?? modal }}><Root {...props} /></Opener>
  }
}

export function FocusTrigger({ children }: { children: ReactElement }) {
  return <Slot.Root ref={useContext(Opener)?.trigger}>{children}</Slot.Root>
}

type Handlers = Pick<ComponentProps<typeof Dialog.Content>, 'onCloseAutoFocus' | 'onInteractOutside'>

// Preserve Radix's outside-click policy. Restoring focus at a scroll-padding
// edge must not scroll the document or any enclosing scroll container.
export function useFocusReturn({ onCloseAutoFocus, onInteractOutside }: Handlers): Handlers {
  const origin = useContext(Opener)
  const outside = useRef(false)
  return {
    onInteractOutside(event) {
      onInteractOutside?.(event)
      const pointer = event.detail.originalEvent
      if (!event.defaultPrevented && (!origin?.modal || 'button' in pointer &&
        (pointer.button === 2 || pointer.button === 0 && pointer.ctrlKey))) outside.current = true
    },
    onCloseAutoFocus(event) {
      onCloseAutoFocus?.(event)
      const button = origin?.trigger.current
      if (!event.defaultPrevented && !outside.current && button?.isConnected) {
        event.preventDefault()
        button.focus({ preventScroll: true })
      }
      outside.current = false
    },
  }
}
