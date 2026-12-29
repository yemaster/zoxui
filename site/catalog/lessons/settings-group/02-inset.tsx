// 内嵌设置
// 把设置组放进卡片或面板时，可以用 `variant="inset"` 去掉设置组自身的阴影。
import { useId } from 'react'
import { Checkbox, SettingsGroup, SettingsRow, Stack, Text } from 'zoxui'

export default function Example() {
  const id = useId()
  return (
    <Stack width="full">
      <Text id={id} weight="medium">同步内容</Text>
      <SettingsGroup variant="inset" aria-labelledby={id}>
        <SettingsRow label="书签"><Checkbox defaultChecked /></SettingsRow>
        <SettingsRow label="阅读列表"><Checkbox /></SettingsRow>
        <SettingsRow label="浏览记录"><Checkbox /></SettingsRow>
      </SettingsGroup>
    </Stack>
  )
}
