// 点击文字切换开关
// 把开关放在 `SettingsRow` 里，点击「自动翻页」这几个字也能切换开关。
import { SettingsGroup, SettingsRow, Switch } from 'zoxui'

export default function Example() {
  return (
    <SettingsGroup aria-label="阅读偏好">
      <SettingsRow label="显示页码"><Switch defaultChecked /></SettingsRow>
      <SettingsRow label="自动翻页"><Switch /></SettingsRow>
      <SettingsRow label="记住阅读位置"><Switch defaultChecked /></SettingsRow>
    </SettingsGroup>
  )
}
