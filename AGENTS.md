# Zox UI 使用约定

## Codex

- 在安装了 Zox UI 的项目中运行一次 `npx --no-install zoxui skill`，在新会话中使用 `$zoxui`。项目本地 Skill 不改全局配置。
- 用 `npx --no-install zoxui list --json` 列出全部模板，用 `npx --no-install zoxui show admin button --code` 按需获取属性和源码。
- 完成后执行 `npx --no-install zoxui check src/App.tsx --json`。检查只读取指定的页面文件，需要项目安装 TypeScript。违规项会带文件名、行列和处理建议。

## 写页面前

- 读取同目录的 `llms.txt`，按组件名查属性。真实类型在 `dist/index.d.ts`，示例在 `examples/<slug>.tsx`。源码仓库中对应 `src/index.ts`、`site/catalog/demos` 和 `site/examples`。
- 新项目优先按需引入。组件和布局骨架用 `zoxui/ui/<模板名>`，如 `import { Button } from 'zoxui/ui/button'`。子组件沿用同一入口，SettingsRow 从 settings-group 导入，toast 和 Toaster 从 toast 导入。整页组件如 SalesDashboard 从 `zoxui/blocks/admin` 导入。浏览器打包器自动加载对应样式，不要再导入全量 CSS。Node 的服务端入口只提供 JS，客户端也要使用相同入口。
- 已有项目如果统一导入 `zoxui/styles.css`，继续从 `zoxui` 具名导入。仅在使用整页组件时再加 `zoxui/blocks/<模板名>.css` 或一次性引入 `zoxui/blocks.css`。同一应用选定一种方式。
- 只需要导航菜单时，使用 `Menu`。执行 `npx --no-install zoxui show menu --example=sidebar --on-demand` 查看侧栏示例。横排、底部和二级菜单分别用 `basic`、`bottom` 和 `submenu`。位置由外层 Stack 决定。标志、名称与操作用 `logo`、`brand`、`actions`，`align` 设置对齐，`splitAt` 设置右侧首项的 value。横排 `Menu` 和 `TopNav` 默认用字色和细线标出当前项，拖动时细线随栏目宽度变化。开启液态玻璃后显示圆角底板。示例见 `zoxui show menu --example=drag`。站点名称、操作区和窄屏抽屉一起使用时选 `TopNav`。执行 `zoxui show top-nav --example=basic` 查看骨架，省略 `--example` 查看照片图库。
- 可自由输入并提供建议时选 AutoComplete，只能选固定值时用 Select。多级目录用 Tree。局部滚动用 ScrollArea，将 Anchor 放进 header，BackTop 放进 floating，避免联动外页。
- `npx --no-install zoxui show pagination --json` 列出可用示例。用 `npx --no-install zoxui add pagination List.tsx --example=composition --on-demand` 生成搜索、筛选和分页的组合。按需模式下 show 与 add 都传 `--on-demand`。轻量包不带照片，按命令返回的 external 列表替换图片。
- 开发环境为 React 19，图标从 `lucide-react` 具名导入。
- 先选现有页面骨架，再组合组件。可以运行 `npx zoxui add auth Login.tsx` 复制已安装包的示例。目标文件已存在时命令会退出。
- 优先遵循项目已有的路由、数据层、可访问性要求和用户指令。

| 任务 | 组件 | 模板名 |
| --- | --- | --- |
| 站点导航栏与图库 | TopNav · PhotoGallery | top-nav |
| 登录与注册 | AuthLayout · AccountBlock | auth |
| 产品首页 | LandingLayout · ProductShowcase | landing |
| 数据和操作 | AdminLayout · SalesDashboard | admin |
| 工作区与侧栏 | DrawerLayout · MailInbox | drawer |
| 文档与阅读 | DocsLayout · HandbookBlock | docs |

布局列中，前者是插槽骨架，后者是包含交互的整页组件。用 `zoxui show SalesDashboard --code` 查看可传数据和事件。`zoxui add` 自动放置 public 图片，已有同内容图片会复用。可直接换成业务图片。

- 让订单、章节、图库和邮件的数组引用跟随数据变化。常量提到组件外，数据更新时传入新数组。控制输入和鼠标位置变化时避免重新生成示例数据。
- 横排 `Menu`、`TopNav`、`BottomNav`、`TabsList` 和 `FilterGroup` 都支持按住当前项拖动，松手后切换，顺序不变。用 `draggable={false}` 关闭。Tabs、导航、表单和抽屉已包含状态过渡。动态选项卡可直接传 `<TabsContent value={value}>`，保留面板中的表单和焦点。共享编辑器、筛选列表和预览区使用 `<Tabs animateContent={false}>`，只移动选中指示器，保留原有节点。

## 桌面工作区

- 独立底栏用 `BottomNav`，按需入口是 `zoxui/ui/bottom-nav`。默认悬浮在视口底部。在定位容器内用 `position="absolute"`，在文档流里用 `position="inline"`。每项传 `label`、可选的 `icon` 和 `href` 或 `onClick`，用 `active` 标出当前项。实色和毛玻璃底栏只强调图标和文字，液态玻璃底栏才显示选中底板。
- 优先展示用户的工作对象。DrawerLayout 在手机上自动显示底部标签栏，复用侧栏的 items。标题和导航放左侧，少量高频操作放右侧。侧栏至多两级，避免每一行都包一张卡片。
- 列表用 SearchInput、FilterGroup 与 Pagination。查询变化时重置页码，翻页复用已筛选数据。等待时用 Skeleton，空结果用 Empty 并提供恢复操作。分段占比用 Distribution，带显隐的密码字段用 PasswordInput，日程标记用 Calendar 的 modifiers.marked。
- 同一任务的操作用 Toolbar 和 ToolbarButton，组和纯图标按钮各有 aria-label。覆盖照片或画布时，可用毛玻璃 variant="glass" 或液态玻璃 variant="liquid"。材质用 blur、tint、saturation、shine 调节，refraction 仅用于液态玻璃。键盘可用 Tab 进入、方向键切换。
- 成组开关用 SettingsGroup 和 SettingsRow，每行一个 Switch 或 Checkbox。切换视图用 Tabs，工具区可用 TabsList size="sm"。使用短标签，保留必要的状态和错误信息。
- 现有控件自带按压、选中、展开和收起反馈。不要再为每个控件套 Motion。仅在内容切换时使用一次短过渡。自定义展开用 `<Motion open={open}>`，从列表进入详情用 `usePageTransition`。在 html 上用 data-motion 设置 off、subtle、standard 或 expressive。

## 选组件

- 面包屑路径用 Breadcrumb，分步任务用 Steps，同级内容切换用 Tabs。表单单选一天用 DatePicker，常驻日历或日期区间用 Calendar。可加减的量用 NumberInput，清空回调值为 null。
- 轻量确认用 Popconfirm，复杂决策用 Dialog。Alert 留在页面内，toast 提示短时结果。单个按钮等待用 loading，局部等待用 Spinner，已知进度用 Progress，首屏内容占位用 Skeleton。
- Card、Toolbar 的 shadow 控制单处投影。全局阴影强度可选引入 zoxui/shadows.css，在 html 设置 data-shadow 为 none、soft、standard 或 strong。全局玻璃可选引入 zoxui/liquid.css，在 html 添加 data-liquid。关闭时移除属性。显式 variant="liquid" 独立生效，视频或跨域底图请指定 foreground。

## 页面组合

- 长网格的卡片高度接近时，给 Grid 传 `estimatedItemHeight`，填单张卡片的预估像素高度。项目内有吸顶或溢出内容时省略。上万条数据先分页，此选项仍会挂载所有项目。
- 使用 Grid 做自适应多列。使用 Stack 安排布局，默认纵向，横向用 `direction="row"`。字段间距 gap={2}，操作间 gap={3}，同组 gap={4}，分组 gap={6} 或 {8}。允许换行时加 wrap。
- 使用 Text 的 as、size、tone 和 weight 表达层级。页面标题用 2xl 与 semibold，章节用 xl 与 medium，示例标题用 lg 与 medium。正文用 md，表单说明用 sm，图注用 xs。中文保留自然字距。图标用 Lucide，保持默认描边。等宽字体只给源码。禁止 emoji 图标、首字母占位头像和带深色底框的 Logo。
- 标题简明，表单保留可见 Label、错误提示和恢复操作。避免口号、装饰性英文小标题和重复说明。
- 同排的 Button、Input、SearchInput 和 SelectTrigger 用同一档 size。sm 为 32px，default 为 40px，lg 为 48px。选中状态交给 Menu、Tabs 和 FilterGroup，通过数据切换，保留组件自带的行高、颜色与动效。
- 每个操作区保留一个主按钮。次要操作用 secondary 或 ghost，删除用 destructive。Button 默认 type="button"，提交时显式使用 type="submit"。链接用 asChild 配合 a。图标按钮必须有 aria-label。
- 使用 CardHeader、CardContent、CardFooter 提供内边距。优先留白与柔和阴影，避免套卡、重复描边和长分隔线。玻璃仅用于内容有层叠的场合。
- 统一在 html 上设置 data-accent 与 dark 类，以覆盖通过 Portal 挂载的浮层。可选色为 blue、jade、iris、amber、rose、ink。更多细则见 DESIGN.md。
- 先用现有插槽和变体完成任务。不要在业务页面散写颜色、阴影、圆角、字体、任意类名或内联样式，不修改 node_modules。确需扩展时，先复用组件封装业务组合，再在共享层增加类型化变体和示例。

## 验收

- 数据请求处理等待、失败、空结果和重试。示例里的表单校验与本地状态需要按任务对接真实业务。
- 验证键盘操作、焦点回退、手机宽度、深色、减少动效和降低透明度。浮层带标题，触发操作清晰且可以撤销或关闭。
- 在组件库源码项目内新增组件时，同时维护导出、scripts/entries.mjs 的样式依赖、文档数据、演示和体积测试。执行 `npm test` 和 `npm run build`，构建会刷新安装包、类型和 Agent 索引。
