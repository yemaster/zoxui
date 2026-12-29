import type { ComponentProps } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Stack, Text } from '../foundations/index.js'

const sizes = { sm: 14, default: 20, lg: 28 }

export type SpinnerProps = Omit<ComponentProps<'div'>, 'children'> & {
  size?: keyof typeof sizes
  label?: string
  animate?: boolean
}

export function Spinner({
  size = 'default', label, animate = true, 'aria-label': name, ...props
}: SpinnerProps) {
  return (
    <Stack data-slot="spinner" direction="row" gap={2} align="center"
      role="status" aria-label={name || label || '正在加载'} {...props}>
      <LoaderCircle aria-hidden className={animate ? 'zx-spinner' : undefined} size={sizes[size]} />
      {label && <Text size="sm" tone="muted">{label}</Text>}
    </Stack>
  )
}
