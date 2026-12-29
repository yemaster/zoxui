import { SettingsGroup, SettingsRow, Switch } from 'zoxui'

export default function Settings() {
  return (
    <SettingsGroup aria-label="同步偏好">
      <SettingsRow label="自动同步"><Switch defaultChecked /></SettingsRow>
      <SettingsRow label="使用移动网络"><Switch /></SettingsRow>
    </SettingsGroup>
  )
}
