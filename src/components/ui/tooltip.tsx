'use client'

import { createContext, useContext, type ComponentProps } from 'react'
import { Tooltip as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'

const HasProvider = /* @__PURE__ */ createContext(false)

export function TooltipProvider(props: ComponentProps<typeof Base.Provider>) {
  return (
    <HasProvider.Provider value>
      <Base.Provider delayDuration={300} {...props} />
    </HasProvider.Provider>
  )
}

export function Tooltip(props: ComponentProps<typeof Base.Root>) {
  const shared = useContext(HasProvider)
  const tooltip = <Base.Root {...props} />
  return shared ? tooltip : <TooltipProvider>{tooltip}</TooltipProvider>
}

export function TooltipTrigger(props: ComponentProps<typeof Base.Trigger>) {
  return <Base.Trigger data-slot="tooltip-trigger" {...props} />
}

export function TooltipContent({ className, ...props }: ComponentProps<typeof Base.Content>) {
  return (
    <Base.Portal>
      <Base.Content
        data-slot="tooltip-content"
        className={cn('zx-floating zx-tooltip', className)}
        sideOffset={6}
        collisionPadding={8}
        {...props}
      />
    </Base.Portal>
  )
}
