import type { ComponentProps, ReactNode } from 'react'
import { Stack, Text } from '../foundations/index.js'
import { withClass } from '../../lib/utils.js'

export type EmptyProps = Omit<ComponentProps<'div'>, 'title'> & {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
}

function hasContent(node: ReactNode) {
  return node != null && typeof node !== 'boolean' && node !== ''
}

export function Empty({ title, description, icon, children, className, ...props }: EmptyProps) {
  const hasIcon = hasContent(icon)
  const hasDescription = hasContent(description)
  const hasActions = hasContent(children)
  const titleOnly = !hasIcon && !hasDescription && !hasActions

  return (
    <Stack data-slot="empty" className={withClass('zx-empty', className)} align="center" justify="center" gap={4} width="full" {...props}>
      {hasIcon && <div className="zx-empty-icon" aria-hidden>{icon}</div>}
      <Stack gap={1} align="center" maxWidth="sm" width="full">
        <Text weight="medium" size={titleOnly ? 'md' : 'lg'} tone={titleOnly ? 'muted' : 'default'}>{title}</Text>
        {hasDescription && <Text size="sm" tone="muted">{description}</Text>}
      </Stack>
      {hasActions && (
        <Stack direction="row" align="center" justify="center" gap={2} width="full" wrap>{children}</Stack>
      )}
    </Stack>
  )
}
