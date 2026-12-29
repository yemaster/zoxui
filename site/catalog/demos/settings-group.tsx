import { SettingsGroup, SettingsRow, Switch } from 'zoxui'

export default function SettingsDemo() {
  return (
    <SettingsGroup aria-label="通知偏好">
      <SettingsRow label="允许通知"><Switch defaultChecked /></SettingsRow>
      <SettingsRow label="播放声音"><Switch /></SettingsRow>
    </SettingsGroup>
  )
}
