---
name: zoxui
description: 在使用 Zox UI 或明确要求使用 zoxui 的 React 项目中设计、实现和检查网页。选取已有页面骨架、查询实际组件 API、复用 TypeScript 模板并检查样式规范。
---

# Zox UI

先看项目依赖、路由及应用入口。以下命令使用已安装的本地 zoxui，避免下载同名包。源码仓库内先执行 npm run build:lib，改用 node bin/zoxui.mjs。若项目尚未安装，从项目提供的 tgz 安装，不假设 npm 已发布。

## 选择页面骨架

用 `npx --no-install zoxui list` 查看当前版本。按主要任务选一种骨架，多个区域用插槽组合。

| 场景 | 模板名 | 关键组件 |
| --- | --- | --- |
| 站点导航栏与图库 | top-nav | TopNav · PhotoGallery |
| 登录或注册 | auth | AuthLayout · AccountBlock |
| 产品首页 | landing | LandingLayout · ProductShowcase |
| 管理和列表 | admin | AdminLayout · SalesDashboard |
| 侧栏工作区 | drawer | DrawerLayout · MailInbox |
| 侧栏文档 | docs | DocsLayout · HandbookBlock |

用 `npx --no-install zoxui show admin grid button` 查询插槽、类型和默认值。加 `--code` 看真实用法，或用 `npx --no-install zoxui add admin Dashboard.tsx` 复制模板，不覆盖已有文件。示例数据和行为应换成当前业务。命令支持 `--json` 查询。

同一行的第一个组件负责布局，第二个组件接受业务数据并负责状态与交互。完整包会复制相应的图片到 public。订单、邮件、章节和照片数组只在内容变化时更新，便于复用搜索索引和汇总结果。Tabs 与导航内置切换过渡，共享编辑器、筛选列表和预览区使用 `<Tabs animateContent={false}>`，只移动选中指示器，保留原有节点。

## 桌面应用

- 独立底栏用 `BottomNav`，按需入口是 `zoxui/ui/bottom-nav`。默认悬浮在视口底部。在定位容器内用 `position="absolute"`，在文档流里用 `position="inline"`。每项传 `label`、可选的 `icon` 和 `href` 或 `onClick`，用 `active` 标出当前项。
- 在工作区直接呈现对象，侧栏用于定位，工具栏用于操作。DrawerLayout 在电脑上使用侧栏，在手机上把同一组入口放到底部。只在产品展示场景使用大标题和大图。
- 画布操作用 Toolbar 和 ToolbarButton，组及图标按钮各有 aria-label。工具栏覆盖图片时可用 variant="liquid"。密集的视图切换用 `<TabsList size="sm">`。表单中需要对齐两端时用 `<TabsList grow>`。方向键手动确认用 `<Tabs activationMode="manual">`，按回车或空格切换。
- 成组开关用 SettingsGroup 和 SettingsRow，每行一个 Switch 或 Checkbox，面板内使用 inset。连续列表按行排，避免嵌套卡片。用 `npx --no-install zoxui show drawer toolbar settings-group tabs --code` 查询示例。
- 按钮按压、开关、选中指示与浮层已有动效。自定义展开用 `<Motion open={open}>`。列表进入详情见 `zoxui show motion --example=detail --on-demand`。在 html 上用 data-motion 设置 off、subtle、standard 或 expressive。

## 选组件

- 层级路径用 Breadcrumb，办理流程用 Steps，同级视图用 Tabs。
- 日期字段用 DatePicker，常驻、范围或多选日历用 Calendar。数量用 NumberInput，清空后值为 null，编号用 Input。表单示例可运行 `npx --no-install zoxui add date-picker Day.tsx --example=form --on-demand`。
- 当前区域的提示用 Alert，短时结果用 toast。简短确认用 Popconfirm，多项决策用 Dialog。等待时选 Button loading、局部 Spinner 或内容占位 Skeleton，已知进度用 Progress。
- 单处投影用 Card 或 Toolbar 的 shadow。用 shine 调整边缘高光，设为 0 关闭。避免叠加整块渐变。文字自动适应背景，跨域图片或视频上指定 foreground。运行 `npx --no-install zoxui show card --example=shadow --on-demand` 查看示例。
- 仅在需要全局效果时，引入 `zoxui/shadows.css` 配合 html 的 data-shadow（none、soft、standard、strong），或引入 `zoxui/liquid.css` 配合 html 的 data-liquid。移除 data-liquid 即关闭全局玻璃，不影响显式 variant="liquid"。

## 组装界面

- 新项目优先按需引入。组件和布局骨架用 `zoxui/ui/<模板名>`，如 `import { Button } from 'zoxui/ui/button'`。子组件沿用同一入口，SettingsRow 从 settings-group 导入，toast 和 Toaster 从 toast 导入。整页组件如 SalesDashboard 从 `zoxui/blocks/admin` 导入。浏览器打包器自动加载对应样式，不要再导入全量 CSS。Node 的服务端入口只提供 JS，客户端也要使用相同入口。
- 已有项目如果统一导入 `zoxui/styles.css`，继续从 `zoxui` 具名导入。仅在使用整页组件时再加 `zoxui/blocks/<模板名>.css` 或一次性引入 `zoxui/blocks.css`。同一应用选定一种方式。
- 只需要导航菜单时，使用 `Menu`。执行 `npx --no-install zoxui show menu --example=sidebar --on-demand` 查看侧栏示例。横排、底部和二级菜单分别用 `basic`、`bottom` 和 `submenu`。位置由外层 Stack 决定。标志、名称与操作用 `logo`、`brand`、`actions`，`align` 设置对齐，`splitAt` 设置右侧首项的 value。站点名称、操作区和窄屏抽屉一起使用时选 `TopNav`。执行 `zoxui show top-nav --example=basic` 查看骨架，省略 `--example` 查看照片图库。
- 横排 `Menu` 和 `TopNav` 默认用字色和细线标出当前项，拖动时细线随栏目宽度变化。`BottomNav` 用图标和文字标出当前项。这三种导航只在启用液态玻璃时显示圆角选中底板。
- 横排 `Menu`、`TopNav`、`BottomNav` 以及 `TabsList` 和 `FilterGroup` 默认支持按住当前项拖动，松手后切换，顺序不变。用 `draggable={false}` 关闭。选项卡把属性写在 `TabsList` 上。示例见 `zoxui show menu --example=drag`。
- 可自由输入并提供建议时选 AutoComplete，只能选固定值时用 Select。多级目录用 Tree。局部滚动用 ScrollArea，将 Anchor 放进 header，BackTop 放进 floating，避免联动外页。
- `npx --no-install zoxui show pagination --json` 列出可用示例。用 `npx --no-install zoxui add pagination List.tsx --example=composition --on-demand` 生成搜索、筛选和分页的组合。按需模式下 show 与 add 都传 `--on-demand`。轻量包不带照片，按命令返回的 external 列表替换图片。
- 图标只用 lucide-react 的具名图标。默认使用 Geist 与系统中文。首屏流量严格时可以在 html 设置 data-font="system"。
- 搜索并在输入框下方选择结果用 `SearchList`，列表项提供 label，可传 description 与 Lucide icon。默认回填，跳转时用 `fillOnSelect={false}` 和 `onSelectItem`。按需入口为 `zoxui/ui/search-input`。在玻璃上组合表单只给外层 Card 设材质，参见 `zoxui show card --example=sharing --on-demand`。
- 筛选已有表格用 SearchInput 和 FilterGroup，翻页用 Pagination。查询变化才重算结果，翻页只截取当前页。等待和无结果用 Skeleton、Empty。登录用 PasswordInput。排名占比用 Distribution。
- 文字用 Text。2xl 与 semibold 用于页面标题，xl 或 lg 与 medium 用于分节。正文用 md，说明用 sm，xs 留给时间和图注。使用默认字距与行高。
- 先决定首要任务、主要操作和内容层级。每区只突出一个操作，次要按钮用 secondary 或 ghost。标题与标签简短，必要的错误、空状态与表单提示要保留。省去口号、装饰性标签、emoji 图标、文字头像和深底框 Logo。
- 长网格的卡片高度接近时，给 Grid 传 `estimatedItemHeight`，填单张卡片的预估像素高度。项目内有吸顶或溢出内容时省略。上万条数据先分页，此选项仍会挂载所有项目。
- 用 Stack 做单轴排列，默认纵向。横向工具栏用 direction="row" align="center" wrap。gap={2} 用于字段，{4} 用于内容，{6} 用于分组。多列用 Grid，文字用 Text，内容卡片搭配 CardContent。避免套卡和多余分隔线。
- 照片上的正文用毛玻璃 glass，短标签或悬浮工具栏用液态玻璃 liquid。优先沿用默认值。液态玻璃的 tint 在浅色和深色下分别为 4% 和 7%，saturation 为 100%，refraction 为 8px。大量照片同时展示时，用 refraction={0} 关闭折射。
- 首选默认主题。需要品牌色时，在 html 设置 data-accent 为 blue、jade、iris、amber、rose 或 ink。深色用 html.dark，浮层才能继承。动效使用 Motion，避免引入额外动效包。
- 同排的 Button、Input、SearchInput 和 SelectTrigger 用同一档 size。sm 为 32px，default 为 40px，lg 为 48px。输入框悬停时有很淡的中性阴影，聚焦时用光标和柔和阴影提示位置。保留原底色，不加底线。菜单和列表用字色、字重或图标表示选中，避免整行填色。用 Menu、Tabs 和 FilterGroup 管理选中状态。
- 在组件或插槽中表达样式。业务页面避免 className、style、新 CSS 文件和裸控件。确有未覆盖的需求，先考虑复用组合或共享变体，遵循已有项目约束。特殊规则见 node_modules/zoxui/DESIGN.md。
- 图标按钮有 aria-label，输入有可见 Label，对话框有 DialogTitle。提交按钮显式设置 type="submit"。真实交互有结果与可恢复路径。

## 验证

对新增页面运行 `npx --no-install zoxui check src/App.tsx`，根据行号修复或说明项目需要的例外。检查器依赖项目的 TypeScript。继续执行项目类型检查和构建，实际检查桌面、窄屏、键盘、深色及关键业务操作。静态检查不评判视觉质量。
