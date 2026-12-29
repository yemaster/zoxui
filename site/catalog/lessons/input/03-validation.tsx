// 检查邮政编码
// 离开输入框时，如果邮编不符合 `pattern`，下方会显示错误提示。用 `aria-describedby` 把提示和输入框关联起来。
import { useId, useState } from 'react'
import { Input, Label, Stack, Text } from 'zoxui'

export default function Example() {
  const id = useId()
  const [invalid, setInvalid] = useState(false)

  return (
    <Stack gap={2} width="full">
      <Label htmlFor={id}>邮政编码</Label>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="postal-code"
        placeholder="6 位数字"
        pattern="[0-9]{6}"
        aria-invalid={invalid}
        aria-describedby={invalid ? id + '-error' : undefined}
        onBlur={event => setInvalid(event.currentTarget.validity.patternMismatch)}
        onChange={() => setInvalid(false)}
      />
      {invalid && (
        <Text id={id + '-error'} role="alert" tone="destructive" size="sm">
          邮政编码需要填 6 位数字
        </Text>
      )}
    </Stack>
  )
}
