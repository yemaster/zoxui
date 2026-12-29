import type { ComponentProps, ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { Stack, Text } from '../foundations/index.js'
import { Button } from './button.js'

const tones = {
  info: [Info, 'var(--primary)'],
  success: [CircleCheck, 'var(--success)'],
  warning: [TriangleAlert, 'var(--warning)'],
  destructive: [CircleAlert, 'var(--destructive)'],
} as const

const messageStyle = { flex: 1 }

export type AlertProps = Omit<ComponentProps<'div'>, 'title'> & {
  title: ReactNode
  description?: ReactNode
  tone?: keyof typeof tones
  showIcon?: boolean
  onDismiss?: () => void
  dismissLabel?: string
}

export function Alert({
  title, description, tone = 'info', showIcon = true, children, onDismiss, dismissLabel = '关闭提示', ...props
}: AlertProps) {
  const [Icon, color] = tones[tone]
  return (
    <Stack data-slot="alert" data-tone={tone} direction="row" align="center" gap={2}
      role={tone === 'destructive' ? 'alert' : 'status'} {...props}>
      {showIcon && <Icon aria-hidden size={20} color={color} />}
      <Stack gap={1} style={messageStyle}>
        <Text size="sm" weight="medium">{title}</Text>
        {(description || description === 0) && <Text size="sm" tone="muted">{description}</Text>}
        {(children || children === 0) && <Stack direction="row" gap={2} wrap>{children}</Stack>}
      </Stack>
      {onDismiss && (
        <Button variant="ghost" size="icon-sm" aria-label={dismissLabel} onClick={onDismiss}><X aria-hidden /></Button>
      )}
    </Stack>
  )
}
