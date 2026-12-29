# Zox UI

[![main 浏览器回归测试](https://github.com/yemaster/zoxui/actions/workflows/ui.yml/badge.svg?branch=main)](https://github.com/yemaster/zoxui/actions/workflows/ui.yml?query=branch%3Amain)
[![master 文档部署](https://github.com/yemaster/zoxui/actions/workflows/pages.yml/badge.svg?branch=master)](https://github.com/yemaster/zoxui/actions/workflows/pages.yml?query=branch%3Amaster)

[在线文档](https://yemaster.github.io/zoxui/) · [组件目录](https://yemaster.github.io/zoxui/components/) · [安装](https://yemaster.github.io/zoxui/docs/installation/)

基于 shadcn/ui 和 Radix 的 React 19 组件库。提供 50 组组件、6 种页面布局、中文交互文档、可复制的 TypeScript 示例和 Agent 使用约定。基础样式和整页模板样式分开加载。

[页面布局](docs/layouts.png) · [桌面预览](docs/home.png) · [手机预览](docs/mobile.png) · [Codex 实测](trials/ledger/RESULTS.md) · [性能记录](docs/performance.md)

## 本地开发

建议 Node.js 24 与 npm 11。源码项目使用 Vite，构建脚本使用 Node 原生 TypeScript 类型擦除。

```sh
npm ci
npm run dev
```

开发服务器默认使用 [127.0.0.1:4174](http://127.0.0.1:4174/)，启动前先生成安装包。构建后运行 `npm run preview` 可在 [127.0.0.1:4173](http://127.0.0.1:4173/layouts) 预览生产站。打开终端打印的地址，访问 /docs、/components、/layouts、/design 或 /agent。修改公共 API 后执行 `npm run package` 更新下载内容。

## 发布文档

`main` 运行[浏览器回归测试](https://github.com/yemaster/zoxui/actions/workflows/ui.yml?query=branch%3Amain)。[GitHub Pages 发布环境](https://github.com/yemaster/zoxui/actions/workflows/pages.yml?query=branch%3Amaster)只接受 `master`。发布时将已验证的提交快进到 `master`，例如在最新的 `main` 上执行 `git push origin main:master`。Actions 会重新安装依赖、测试、构建，并检查直达链接和下载文件。

## 查组件配置

打开[按钮示例](https://yemaster.github.io/zoxui/components/button/)，选择预设或调整配置，点击「查看代码」或「复制代码」即可得到当前配置的 TSX。「重置」会同时清除配置和预览里的交互状态。

[排版规范](https://yemaster.github.io/zoxui/design/#type) 列出标题、正文和表单的字号与行高。[控件尺寸](https://yemaster.github.io/zoxui/design/#controls)可以同时切换输入框、选择器和按钮的大小。切换页面时，侧栏保持原来的滚动位置。在[多行输入框](https://yemaster.github.io/zoxui/components/textarea/#playground)里选择「动画对白」，可以编辑《蜡笔小新》的对话。在[锚点导航](https://yemaster.github.io/zoxui/components/anchor/#example-sidebar)里点击角色名，就能读到对应的台词。[示例台词](THIRD_PARTY_NOTICES.md#示例台词)列出了译文出处。

50 个组件页共收录 169 个演示、198 组预设（含默认配置）和 730 条 API 记录。安装包还包含 5 个站点导航栏示例。「按需引入」会同步切换示例源码和命令。每个示例都能独立展开与复制。[搜索、筛选与分页](https://yemaster.github.io/zoxui/components/pagination/#example-composition) 展示了组合用法。

[导航菜单](https://yemaster.github.io/zoxui/components/menu/)可以放在内容上方、侧边或底部。横排 `Menu` 和 `TopNav` 默认用细线标出当前栏目，开启液态玻璃后换成圆角底板。带品牌、操作区和窄屏抽屉的站点导航栏用 `TopNav`，见[照片图库](https://yemaster.github.io/zoxui/layouts/top-nav/)。执行 `npx --no-install zoxui add menu Nav.tsx --example=sidebar --on-demand` 复制侧栏示例。

横排菜单、站点导航栏、底栏、选项卡和筛选组都支持[按住当前项拖动](https://yemaster.github.io/zoxui/components/menu/#example-drag)。松手后切换到最近的可用项。竖排选项卡和筛选组可以上下拖动。用 `draggable={false}` 关闭。

用 [AutoComplete](https://yemaster.github.io/zoxui/components/auto-complete/) 输入和补全，用 [Tree](https://yemaster.github.io/zoxui/components/tree/) 浏览多级目录。[ScrollArea](https://yemaster.github.io/zoxui/components/scroll-area/) 内可直接组合 [Anchor](https://yemaster.github.io/zoxui/components/anchor/) 和 [BackTop](https://yemaster.github.io/zoxui/components/back-top/)，切换章节或回到开头只滚动当前区域。

需要自绘滚动条时，在应用根部放一个 `<Scrollbar />`。局部区域用 `<ScrollArea height={240} scrollbar={<Scrollbar visibility="always" />}>…</ScrollArea>`。两者都可从 `zoxui/ui/scroll-area` 按需引入，省略 `Scrollbar` 时保持系统滚动条。

按 `⌘K` 或 `Ctrl+K` 搜索 `TabsList.variant` 可定位到[对应属性](https://yemaster.github.io/zoxui/components/tabs/#api-TabsList.variant)。组件页的 API 表也可以按名称、类型、说明和「必填」筛选。命令行用 `npx --no-install zoxui show tabs --json` 读取同一套 API 数据和快捷键。

## 在另一个 React 项目中使用

从[安装页](https://yemaster.github.io/zoxui/docs/installation/)下载 `zoxui-0.1.0.tgz`，放在应用根目录。也可以在源码仓库运行 `npm run package`，从 `public/` 取包。自备图片时可以安装 `zoxui-0.1.0-lite.tgz`，保留全部 API、示例、类型和 Agent 工具，省去七张模板照片。轻量包的 llms.txt 按属性名建立索引，运行 `npx --no-install zoxui show menu --json` 可以读取完整说明。

```sh
npm install ./zoxui-0.1.0.tgz lucide-react
```

```tsx
import { SettingsGroup, SettingsRow } from 'zoxui/ui/settings-group'
import { Switch } from 'zoxui/ui/switch'

export default function Settings() {
  return (
    <SettingsGroup aria-label="通知偏好">
      <SettingsRow label="接收更新"><Switch defaultChecked /></SettingsRow>
      <SettingsRow label="播放声音"><Switch /></SettingsRow>
    </SettingsGroup>
  )
}
```

浏览器打包时，按需入口自动携带必要样式。子组件和关联类型从同一入口导入。Node 服务端入口只导出 JS，样式由客户端打包器收集。页面拆成懒加载路由时，可以把组件和模板的导入放进相应页面。使用 `<html data-font="system">` 可省去 Geist 文件请求。

| 用途 | 写法 |
| --- | --- |
| 单个组件 | `import { Button } from 'zoxui/ui/button'` |
| 复合组件 | `import { Tabs, TabsList, TabsTrigger, TabsContent } from 'zoxui/ui/tabs'` |
| 布局骨架 | `import { AdminLayout } from 'zoxui/ui/admin'` |
| 完整页面 | `import { SalesDashboard, type SalesOrder } from 'zoxui/blocks/admin'` |

可选地在应用入口将 body 的 margin 设为 0。库的样式重置只作用于组件，主题变量使用 shadcn 的语义名称。已有 shadcn 主题的项目要确认全局样式引入顺序。

大量等高卡片可用 `<Grid estimatedItemHeight={90}>` 给屏幕外的项目预留高度，数值取单张卡片的实际像素高度。参见[长列表](https://yemaster.github.io/zoxui/components/grid/#example-long-list)。

[公开页面迁移清单](docs/migration.md) 说明搜索、分页、榜单、日历和表单的组件选择。[体积与性能](docs/performance.md) 列出测量方式和浏览器入口的体积。

## 桌面应用

独立底栏用 `BottomNav`，按需入口是 `zoxui/ui/bottom-nav`。默认悬浮在视口底部。在定位容器内用 `position="absolute"`，在文档流里用 `position="inline"`。每项传 `label`、可选的 `icon` 和 `href` 或 `onClick`，用 `active` 标出当前项。 [查看示例](https://yemaster.github.io/zoxui/components/bottom-nav/)

[DrawerLayout](https://yemaster.github.io/zoxui/layouts/drawer/) 在桌面显示侧栏，窄于 48rem 时使用悬浮底部标签栏。内容可从底栏下方滚过，末项会完整停在底栏上方。两端共用同一组 `items`。实色和毛玻璃底栏用文字与图标的颜色标出当前项。开启液态玻璃后，整条底栏共用一层玻璃，当前项下方显示圆角底板。

常用操作按功能放入 Toolbar，纯图标使用 ToolbarButton 与 aria-label。照片上的文字可用毛玻璃 `variant="glass"`，悬浮工具栏可用液态玻璃 `variant="liquid"`。[对照效果](https://yemaster.github.io/zoxui/design/#material)或[调整参数](https://yemaster.github.io/zoxui/components/card/#playground)。选项卡与开关自带动效，系统减少动态效果时自动关闭过渡。详见[设计规范](DESIGN.md)。

### 搜索与选择

[搜索列表](https://yemaster.github.io/zoxui/components/search-input/#example-basic)支持按标题或说明筛选。点击、方向键加回车都能选择，Esc 清空。已有表格、图库或原生表单只需 `SearchInput`。

```tsx
import { SearchList } from 'zoxui/ui/search-input'

const albums = [{ label: '山间清晨', description: '今天' }, { label: '湖边', description: '上周' }]

export function AlbumSearch() {
  return <SearchList aria-label="搜索相册" items={albums} />
}
```

### 动效

在 html 上设置 `data-motion`，可选 `off`、`subtle`、`standard`（默认）和 `expressive`。系统开启「减少动态效果」时优先遵循系统设置。

用 `<Motion open={open}>` 控制展开和收起。从列表打开详情时，用 [usePageTransition](https://yemaster.github.io/zoxui/components/motion/#example-detail) 保留列表，按 Esc 返回选中的行。两者都可以从 `zoxui/ui/motion` 按需引入。

### 阴影与液态玻璃

[相册搜索](https://yemaster.github.io/zoxui/components/search-input/#example-photo)和[共享设置](https://yemaster.github.io/zoxui/components/card/#example-sharing)展示了玻璃卡片里的列表、按钮和表单。只需在外层 Card 上设定材质。

在文档站右上角的「外观」里调节[阴影](https://yemaster.github.io/zoxui/design/#shadows)，打开[液态玻璃](https://yemaster.github.io/zoxui/design/#material)后可选择柔和、标准或增强。关闭后会记住上次的选择。[复制当前配置](https://yemaster.github.io/zoxui/design/#palette)或按需引入下面的样式。

```tsx
import 'zoxui/shadows.css'
import 'zoxui/liquid.css'
```

```html
<html lang="zh-CN" data-liquid data-shadow="soft">
```

在 html 上添加 `data-liquid` 使用标准档，`data-liquid="soft"` 更柔和，`data-liquid="strong"` 增强边缘高光。移除属性即可关闭全局效果。单独设置的 `variant="liquid"` 仍然生效。阴影默认是 `standard`，可独立调整。

单独使用 `<Card shadow="sm">` 或 `<Toolbar variant="liquid">` 已包含所需样式。玻璃材质可用 `shine` 调整边缘高光，设为 `0` 关闭。液态玻璃上的文字会自动切换深浅。视频和跨域图片建议直接指定 `foreground="light"` 或 `foreground="dark"`。

## Codex Skill 和本地工具

先在消费项目中安装库，再在项目根目录执行一次以下命令。它只写入新的 .agents/skills/zoxui 目录，保留现有的全局配置及项目指令。

```sh
npx --no-install zoxui skill
```

在项目内新开 Codex 会话，输入「用 $zoxui 做一个简洁的账本，支持按分类筛选、新增和撤销删除」。[Skill](skills/zoxui/SKILL.md) 会引导 Agent 使用以下本地工具。检查器读取指定的页面文件，使用项目已有的 TypeScript。命令支持 JSON 输出，便于其他 Agent 调用。

```sh
npx --no-install zoxui list --json
npx --no-install zoxui show drawer toolbar settings-group --code
npx --no-install zoxui check src/App.tsx --json
```

check 提示 JSX 中的直接样式覆盖、常见非约定图标和字体包、裸控件、内联 emoji 与未命名图标按钮。它不自动修改项目，不替代类型检查、无障碍和视觉验收。可用 `node scripts/prepare-trial.mjs` 在临时目录生成已安装 Skill 的空白项目，前提是已生成安装包。

## Codex 实测

[个人账本](trials/ledger/RESULTS.md) 是一次独立 Codex 测试的结果。可在 [Agent 指南](https://yemaster.github.io/zoxui/agent/#trial)打开实例并下载完整工程。账本沿用 4 像素间距体系、松绿主题和自适应 Grid。页面只引入 zoxui/styles.css。

[北岬光学](trials/north/src/App.tsx) 是第二次独立测试。预装库和 Skill 后，新会话用 17 行 App.tsx 完成选色、规格与购物袋，27 秒完成开发、规范检查和首次构建。[在线示例](https://yemaster.github.io/zoxui/trials/north/)使用随包图片和虚构参数。

## 复用页面和示例

在安装了 Zox UI 的项目中执行下列命令。目标文件已存在时不会写入。图标统一来自 Lucide，字体由样式包本地提供。

```sh
npx zoxui --help
npx --no-install zoxui add auth Login.tsx --on-demand
npx --no-install zoxui add admin Admin.tsx --on-demand
npx --no-install zoxui show input --example=controlled --on-demand
npx --no-install zoxui add pagination List.tsx --example=composition --on-demand
```

上面的按需模式无需再引入 CSS。已有项目使用统一入口时，省略 `--on-demand`，从 `zoxui` 具名导入并在应用入口引入一次 `zoxui/styles.css`。使用整页组件时再引入 `zoxui/blocks.css`。单页应用可将第二个导入替换为 `zoxui/blocks/<模板名>.css`，例如 `zoxui/blocks/admin.css`，两种方式选一种即可。命令行从包内复制模板用到的 WebP，内容相同的图片直接复用。文档站的「页面布局」可切换真机宽度预览、查看设计参考和下载含图片的 ZIP。

| 命令名 | 整页组件 | 可传入的内容 |
| --- | --- | --- |
| landing | ProductShowcase | 型号、配色、价格、规格和结算回调 |
| top-nav | PhotoGallery | 照片、分类和初始收藏 |
| auth | AccountBlock | 品牌、封面、登录注册和找回密码回调 |
| admin | SalesDashboard | 订单、统计日期和默认周期 |
| drawer | MailInbox | 邮箱、邮件、附件和草稿变更回调 |
| docs | HandbookBlock | 分组章节、代码、交互示例和锚点 |

例如，将业务订单传给 `<SalesDashboard brand="山序商店" orders={orders} />` 即可使用统计、筛选、分页和导出。订单、邮件和章节使用不可变数组，数据未变化时保持引用稳定。

示例采用本地数据。账户默认仅做表单校验，购物袋不发起付款，邮件仅留存本次会话的草稿。实际服务由应用通过回调接入。图片生成记录见[素材说明](docs/assets.md)。

Agent 可以先读 [AGENTS.md](AGENTS.md)，再按需读取 [llms.txt](llms.txt)、[设计规范](DESIGN.md) 和 examples 目录。样式原始文件位于 src/styles，组件位于 src/components，布局位于 src/layouts，整页组件位于 src/blocks。基础组件沿用 shadcn/ui 的组合方式、Radix 行为与插槽，变体使用语义类，应用端无需安装 Tailwind。参考来源和许可见 [第三方声明](THIRD_PARTY_NOTICES.md)。

## 构建和检查

| 命令 | 作用 |
| --- | --- |
| npm run build | 类型检查，输出 dist 库、可安装 tgz 和 website 静态文档 |
| npm run preview | 在本地预览生产站 |
| npm test | 模板、类型、SSR、配置示例源码、CLI、设计变量和打包检查 |
| npm run size | 测量生产消费端 gzip 体积，排除 React 和 React DOM |
| npm run bench:render | 构建独立的生产版渲染测试，开发站打开 [测试页](http://127.0.0.1:4174/artifacts/render/index.html) |
| npm run test:browser | 打开浏览器检查页，自动检查交互、窄屏和可访问性。也可在开发站访问 /tests/browser.html |

推送到 `main` 时，[Pages 工作流](.github/workflows/pages.yml)会运行测试、构建文档站并为各页面生成独立入口。发布目录是 `website/`。

修改组件时，同步维护 `site/catalog/data.ts` 的 API、`site/catalog/demos` 的用法示例、`site/catalog/lessons` 的分场景示例、`site/catalog/play` 的交互配置与 `scripts/entries.mjs` 的样式映射。组件和文档资源分开构建。

新增可调示例时参考 [button.tsx](site/catalog/play/button.tsx)。公开导入放在 `Values` 类型导入之前，用 `controls` 定义控件和初始值，`presets` 只写与初始值不同的选项。在 `Example` 函数体中用 `p.属性名` 读取参数，把额外的常量或函数放在示例后面。用 `reset: true` 标记需要重新初始化的参数。测试会编译复制的 TSX，逐个比对示例与预览的渲染结果。
