'use client'

import type { ComponentProps } from 'react'
import { Avatar as Base } from 'radix-ui'
import { cn } from '../../lib/utils.js'

export type AvatarProps = ComponentProps<typeof Base.Root> & { size?: 'sm' | 'default' | 'lg' }

export function Avatar({ className, size = 'default', ...props }: AvatarProps) {
  return <Base.Root data-slot="avatar" data-size={size} className={cn('zx-avatar', className)} {...props} />
}

export function AvatarImage({ className, ...props }: ComponentProps<typeof Base.Image>) {
  return <Base.Image data-slot="avatar-image" className={cn('zx-avatar-image', className)} {...props} />
}

export function AvatarFallback({ className, ...props }: ComponentProps<typeof Base.Fallback>) {
  return <Base.Fallback data-slot="avatar-fallback" className={cn('zx-avatar-fallback', className)} {...props} />
}

export function AvatarGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="avatar-group" className={cn('zx-avatar-group', className)} {...props} />
}
