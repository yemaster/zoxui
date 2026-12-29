'use client'

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from './button.js'
import { Input, type InputProps } from './input.js'

export type PasswordInputProps = Omit<InputProps, 'type'> & {
  visible?: boolean
  onVisibleChange?: (visible: boolean) => void
  showLabel?: string
  hideLabel?: string
}

export function PasswordInput({
  disabled, autoComplete = 'current-password', visible, onVisibleChange,
  showLabel = '显示密码', hideLabel = '隐藏密码', ...props
}: PasswordInputProps) {
  const [revealed, setRevealed] = useState(false)
  const shown = visible ?? revealed

  return (
    <span data-slot="password-input" className="zx-field-actions">
      <Input {...props} disabled={disabled} autoComplete={autoComplete} type={shown ? 'text' : 'password'} />
      <Button
        variant="ghost" size="icon-sm" disabled={disabled}
        aria-controls={props.id} aria-label={shown ? hideLabel : showLabel}
        onMouseDown={event => event.preventDefault()}
        onClick={() => {
          if (visible === undefined) setRevealed(!shown)
          onVisibleChange?.(!shown)
        }}
      >
        {shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
      </Button>
    </span>
  )
}
