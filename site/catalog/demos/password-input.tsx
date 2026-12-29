import { useId } from 'react'
import { Label, PasswordInput, Stack, Text } from 'zoxui'

export default function PasswordInputDemo() {
  const id = useId()
  return (
    <Stack width="full" maxWidth="sm" gap={2}>
      <Label htmlFor={id}>新密码</Label>
      <PasswordInput
        id={id}
        name="password"
        autoComplete="new-password"
        minLength={8}
        aria-describedby={id + '-hint'}
        required
      />
      <Text id={id + '-hint'} size="sm" tone="muted">至少 8 个字符</Text>
    </Stack>
  )
}
