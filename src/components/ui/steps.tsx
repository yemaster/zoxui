'use client'

import type { ComponentProps, ReactNode } from 'react'
import { Check, X } from 'lucide-react'
import { Stack, Text } from '../foundations/index.js'
import { Badge } from './badge.js'
import { Button } from './button.js'

export type StepItem = { label: string; description?: ReactNode; disabled?: boolean }

export type StepsProps = Omit<ComponentProps<'div'>, 'children'> & {
  items: readonly (string | StepItem)[]
  current?: number
  status?: 'active' | 'error'
  orientation?: 'horizontal' | 'vertical'
  onStepChange?: (index: number) => void
}

const tones = { active: 'primary', error: 'destructive', waiting: 'muted', done: 'default' } as const

function marker(state: keyof typeof tones, number: number) {
  if (state === 'done') return <Badge role="img" aria-label="已完成"><Check aria-hidden /></Badge>
  if (state === 'error') return <Badge variant="destructive" role="img" aria-label="出错"><X aria-hidden /></Badge>
  return <Badge variant={state === 'waiting' ? 'secondary' : 'default'}>{number}</Badge>
}

export function Steps({
  items, current = 0, status = 'active', orientation = 'horizontal', onStepChange, ...props
}: StepsProps) {
  if (!items.length) return null
  const step = Number.isFinite(current) ? Math.max(0, Math.floor(current)) : 0
  const horizontal = orientation === 'horizontal'
  return (
    <Stack data-slot="steps" role="list" aria-label="步骤" data-orientation={orientation}
      direction={horizontal ? 'row' : 'column'} wrap={horizontal} align="start" gap={onStepChange ? 1 : 4} {...props}>
      {items.map((item, index) => {
        const { label, disabled, description } = typeof item === 'string' ? { label: item } : item
        const active = index === step
        const state = active ? status : index < step ? 'done' : 'waiting'
        const mark = marker(state, index + 1)
        const title = <Text size="sm" weight={active ? 'semibold' : 'regular'} tone={tones[state]}>{label}</Text>
        return (
          <Stack role="listitem" data-state={state} key={index} align="start" gap={1}>
            {onStepChange ? (
              <Button size="sm" variant="ghost" disabled={disabled}
                aria-current={active ? 'step' : undefined} onClick={() => !active && onStepChange(index)}>
                {mark}{title}
              </Button>
            ) : (
              <Stack direction="row" align="center" gap={2} aria-current={active ? 'step' : undefined}>
                {mark}{title}
              </Stack>
            )}
            {description != null && <Text size="xs" tone="muted">{description}</Text>}
          </Stack>
        )
      })}
    </Stack>
  )
}
