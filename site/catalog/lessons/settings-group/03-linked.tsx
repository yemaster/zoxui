// 暂时停用相关设置
// 关掉「自动备份」后，下面两个开关会变成 `disabled` 状态，暂时不能调整。重新打开后，之前的选择还在。
import { useState } from 'react'
import { SettingsGroup, SettingsRow, Switch } from 'zoxui'

export default function Example() {
  const [backup, setBackup] = useState(true)
  return (
    <SettingsGroup aria-label="设备备份">
      <SettingsRow label="自动备份">
        <Switch checked={backup} onCheckedChange={setBackup} />
      </SettingsRow>
      <SettingsRow label="仅在充电时备份">
        <Switch defaultChecked disabled={!backup} />
      </SettingsRow>
      <SettingsRow label="允许使用移动数据">
        <Switch disabled={!backup} />
      </SettingsRow>
    </SettingsGroup>
  )
}
