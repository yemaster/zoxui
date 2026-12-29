// 补全邮箱地址
// 输入 `sora` 会出现三个邮箱地址。接着输入 `@o`，就只剩下 `sora@outlook.com`。示例已经按域名筛选过，用 `filter={false}` 避免重复筛选。
import { useId, useState } from 'react'
import { AutoComplete, Label, Stack } from 'zoxui'

const domains = ['example.com', 'icloud.com', 'outlook.com']

export default function Example() {
  const id = useId()
  const [value, setValue] = useState('')
  const [name, domain = ''] = value.split('@')
  const options = domains
    .filter(host => host.startsWith(domain.toLowerCase()))
    .map(host => name + '@' + host)

  return (
    <Stack width="full" maxWidth="xs" gap={2}>
      <Label htmlFor={id}>邮箱</Label>
      <AutoComplete id={id} inputMode="email" value={value} onValueChange={setValue}
        options={options} filter={false} minLengthToShow={1} emptyText={null} placeholder="sora" />
    </Stack>
  )
}
