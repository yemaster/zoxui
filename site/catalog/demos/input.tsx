import { useId, useState } from 'react'
import { Input, Label, Stack, Text } from 'zoxui'

export default function InputDemo() {
  const id = useId()
  const [invalid, setInvalid] = useState(false)

  return (
    <Stack gap={2} width="full" maxWidth="sm">
      <Label htmlFor={id}>邮箱</Label>
      <Input
        id={id}
        type="email"
        name="email"
        autoComplete="email"
        placeholder="name@example.com"
        aria-invalid={invalid}
        aria-describedby={invalid ? id + '-error' : undefined}
        onBlur={event => setInvalid(event.currentTarget.validity.typeMismatch)}
        onChange={() => setInvalid(false)}
      />
      {invalid && (
        <Text id={id + '-error'} role="alert" tone="destructive" size="sm">
          请检查邮箱地址的格式
        </Text>
      )}
    </Stack>
  )
}
