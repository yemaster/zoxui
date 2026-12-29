// 查看和隐藏密码
// 输入时点击眼睛图标就能查看密码，再点一次就会隐藏。光标会留在输入框里。
import { useId } from 'react'
import { Label, PasswordInput, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full" gap={2}>
      <Label htmlFor={id}>密码</Label>
      <PasswordInput id={id} placeholder="请输入示例文字" />
    </Stack>
  )
}
