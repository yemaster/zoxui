// 设置新密码
// 注册账号或重设密码时，把 `autoComplete` 设为 `new-password`，让浏览器知道你在设置新密码。
import { useId } from 'react'
import { Label, PasswordInput, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>新密码（必填）</Label>
      <PasswordInput id={id} name="password" autoComplete="new-password" required />
    </Stack>
  )
}
