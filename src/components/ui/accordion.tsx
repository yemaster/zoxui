'use client'

import type { ComponentProps } from 'react'
import { ChevronDown } from 'lucide-react'
import { Accordion as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'

export function Accordion({ className, ...props }: ComponentProps<typeof Base.Root>) {
  return <Base.Root data-slot="accordion" className={cn('zx-accordion', className)} {...props} />
}

export function AccordionItem({ className, ...props }: ComponentProps<typeof Base.Item>) {
  return <Base.Item data-slot="accordion-item" className={cn('zx-accordion-item', className)} {...props} />
}

export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof Base.Trigger>) {
  return (
    <Base.Header data-slot="accordion-header" className="zx-accordion-header">
      <Base.Trigger data-slot="accordion-trigger" className={cn('zx-accordion-trigger', className)} {...props}>
        {children}
        <ChevronDown className="zx-accordion-chevron" aria-hidden size={16} />
      </Base.Trigger>
    </Base.Header>
  )
}

export function AccordionContent({ className, children, ...props }: ComponentProps<typeof Base.Content>) {
  return (
    <Base.Content data-slot="accordion-content" className={cn('zx-accordion-content', className)} {...props}>
      <div className="zx-accordion-body"><div>{children}</div></div>
    </Base.Content>
  )
}
