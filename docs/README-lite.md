# Zox UI 轻量包

适用于 React 19。轻量包保留全部组件、布局、示例和类型，模板照片需要自己提供。运行 `npx --no-install zoxui show top-nav --json` 可以查看图库示例需要的图片。

## 按需使用

```tsx
import { SettingsGroup, SettingsRow } from 'zoxui/ui/settings-group'
import { Switch } from 'zoxui/ui/switch'

export default function Settings() {
  return (
    <SettingsGroup aria-label="通知设置">
      <SettingsRow label="播放提示音"><Switch defaultChecked /></SettingsRow>
    </SettingsGroup>
  )
}
```

浏览器打包时会自动引入这些组件的样式。如果从 `zoxui` 统一导入组件，请在应用入口加载一次 `zoxui/styles.css`。使用整页模板时再引入 `zoxui/blocks.css`。

## 查示例和配置

```sh
npx --no-install zoxui list --json
npx --no-install zoxui show menu --json
npx --no-install zoxui add pagination List.tsx --example=composition --on-demand
npx --no-install zoxui check src/App.tsx --json
```

最后一条命令需要项目已安装 TypeScript。使用 Codex 时，在项目里运行一次 `npx --no-install zoxui skill`，新开会话后输入 `$zoxui`。

[组件索引](llms.txt) · [使用约定](AGENTS.md) · [设计规范](DESIGN.md) · [第三方声明与台词出处](THIRD_PARTY_NOTICES.md)
