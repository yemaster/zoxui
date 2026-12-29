// 离开密码栏后自动隐藏
// 显示密码后，按 Tab 移到眼睛按钮，密码仍然可见。等焦点离开整个密码栏，再把 `visible` 设为 `false`。
import { useId, useState } from 'react'
import { Label, PasswordInput, Stack } from 'zoxui'

export default function Example() {
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <Stack width="full" gap={2} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setVisible(false)
    }}>
      <Label htmlFor={id}>密码</Label>
      <PasswordInput
        id={id}
        visible={visible}
        onVisibleChange={setVisible}
        placeholder="显示密码后按 Tab"
      />
    </Stack>
  )
}
