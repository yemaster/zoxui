# Zox UI 设计规范

Zox UI 将字体、颜色、层次和运动统一在 [tokens.css](src/styles/tokens.css)。可在[设计规范](https://yemaster.github.io/zoxui/design/)里预览并复制主题配置。

## 主题与色彩

默认钴蓝，辅以冷中性色。每个页面使用一个主色，成功、警告和错误保留独立语义。深色会提高主色的明度，并切换主按钮上的文字颜色。给 html 设置主题，让文档流和浮层共享相同的变量。

```html
<html lang="zh-CN" data-accent="jade" class="dark">
```

| 用途 | 变量或属性 | 浅色 | 深色 |
| --- | --- | --- | --- |
| 页面底色 | --background | #F5F5F7 | #101012 |
| 卡片 | --card | #FFFFFF | #1C1C1E |
| 正文 | --foreground | #1D1D1F | #F5F5F7 |
| 辅助文字 | --muted-foreground | #66666B | #ADADB4 |
| 钴蓝 | blue | #006AD5 | #79BBFF |
| 松绿 | jade | #087962 | #63D9BA |
| 鸢尾 | iris | #6952CE | #B9A8FF |
| 陶橙 | amber | #B64E0B | #FFAD6B |
| 玫红 | rose | #BF375E | #FF94AE |
| 石墨 | ink | #23262B | #EDF0F5 |

主按钮用 `--primary` 和 `--primary-foreground`。菜单用文字和图标的明暗区分当前项。`--accent` 可用于徽标和日期范围。新增主题要同时检查默认、悬停、选中和暗色模式。小字对比度目标至少 4.5∶1。状态信息也要有文字或图标。

## 排版、间距和图标

- 字体由 --font-sans 控制。Geist Variable 仅分发一个本地拉丁字形 WOFF2。中文优先系统字体，代码用 --font-mono。需要省去字体请求时，在初始 HTML 的 html 元素上设置 `data-font="system"`，整站沿用系统字族。
- 先用 `as` 选择语义，再用 `size` 与 `weight` 控制外观。中文保留自然字距。常规界面以 400、500 为主，页面标题用 600。700 仅用于需要强调的短文本。
- 让字号和行高一起变化。下表按默认根字号 16 像素列出近似值，字号采用 rem，行高采用无单位倍数。手机页面标题收至 26 像素，正文仍按内容密度使用 14 或 16 像素。

| Text 尺寸 | 字号 / 行高 | 常用场景 | 建议字重 |
| --- | ---: | --- | ---: |
| 2xl | 30 / 40 | 页面标题 | 600 |
| xl | 22 / 32 | 章节标题 | 500 |
| lg | 18 / 26 | 示例标题 | 500 |
| md | 16 / 24 | 正文 | 400 |
| sm | 14 / 22 | 导航、表单、说明 | 400 |
| xs | 12 / 18 | 图注、时间 | 400 |

中文文档层级参考 [Naive UI 排印](https://www.naiveui.com/zh-CN/components/typography) 和 [Ant Design 字体](https://ant.design/docs/spec/font-cn/)，文字层级和行高参考 [Fluent 2](https://fluent2.microsoft.design/typography) 与 [Radix Themes](https://www.radix-ui.com/themes/docs/theme/typography)。

- 图标统一用 Lucide，控件内 16 至 20 像素，常规描边 1.8。装饰图标隐藏于辅助技术，单独承载操作时为按钮提供名称。
- 间距采用 4 像素基数。组内 8 至 16，组间 24 至 32，页面区间 48 至 64。Stack 自动处理常用排列与对齐。
- 根节点 --radius 默认为 12px。xs、sm、md、lg、xl 对应约 6、9、12、16、22px。输入控件用 md，分组用 lg，卡片用 xl。按钮采用胶囊形，独立图标按钮采用圆形。圆角预设为 8、12、16px。

## 跨页面的一致性

- 页面使用 `--text-page`，导航品牌用 18 像素和 600 字重。产品首屏可放大主标题，导航和操作区沿用常规尺寸。
- 菜单、页内目录、树节点和下拉项共用 20 像素的控件行高 `--line-control`。常规侧栏单行至少 36 像素。紧凑控件使用 `--text-compact`，默认 13 像素。图标与文字在同一行居中，页面无需另加偏移量。
- 目录和列表选中时强调名称或图标，整行保持透明。分段选项卡用轻微投影提示选中位置，线型选项卡保留短线。筛选组、分页、收起的侧栏和工具栏用文字颜色的 10% 作为选中底色。键盘焦点与选中状态可以同时辨认。
- 相同功能优先用相同组件。站内搜索和模板搜索共用输入、结果列表和快捷键。切换照片滤镜、模板预览等持续显示的内容时，在 Tabs 上设置 `animateContent={false}`，保留选中指示器的过渡。

## 表单与列表

- 输入框默认用 `filled`，工具区已有底色时可以用 `plain`。悬停时只加一层很淡的中性阴影，聚焦时用光标和柔和阴影提示位置，底色保持不变。选择器展开时箭头转向，勾号标明已选值。错误字段用红色提示并附上原因。高对比度模式保留焦点轮廓。
- 单行字段和按钮共用三档高度。密集筛选用 sm（32 像素），普通表单用 default（40 像素），登录表单用 lg（48 像素）。同一行保持尺寸一致。输入框上方保留 Label，不用占位字代替字段名。
- 搜索并选择一项时使用 SearchList。结果行用简短标题，按需补充图标和一项辅助信息。输入时筛选，确认后回填。搜索结果已经显示在表格或图库中时，用 SearchInput。
- 筛选一组互斥条件用 FilterGroup，切换内容面板用 Tabs。短标签用分段样式。表单中用 `<TabsList grow>` 等分整行。较长的栏目用 `variant="line"`，文字和图标切换时保持原位。等待与空结果分开呈现。清除筛选后将焦点移回搜索框。
- 在长网格里，卡片高度相近时可以给 Grid 传 `estimatedItemHeight`。预估高度含内边距，单位为 px。浏览器优先排版视口附近的内容。列表项有吸顶元素或需要越界显示时，保留默认值。
- Empty 的标题写清楚缺什么。需要说明时加一句原因或解决办法。提供清除筛选、重新加载等操作时，用一个按钮即可。图标可选，默认使用 Lucide。参考 [Apple 的空状态](https://developer.apple.com/videos/play/wwdc2023/10055/?time=505)、[shadcn/ui Empty](https://ui.shadcn.com/docs/components/empty) 和 [Ant Design 空状态](https://ant.design/components/empty-cn/)。
- Motion 的 fast、normal、slow 对应 100、160、240 毫秒。短反馈优先 fast，内容切换用 normal，整块入场用 slow。仅为确实新出现的内容选择方向，保留正在编辑的输入框。

## 导航与局部滚动

- 把 `Menu` 放在需要切换内容的区域。横排可放在内容上方或下方，竖排适合侧栏。单独的菜单不固定位置，带品牌、操作区和自动折叠的站点导航栏使用 `TopNav`。参考 [Element UI 的横排和侧栏](https://element.eleme.io/#/zh-CN/component/menu) 和 [Vuetify 的底部导航](https://vuetifyjs.com/en/components/bottom-navigation/)。
- 菜单最多两层。允许独立控制当前项和展开的分组，收起时保留图标的无障碍名称。参考 [Naive UI 的菜单](https://www.naiveui.com/zh-CN/os-theme/components/menu)、[Ant Design 的分组与折叠](https://ant.design/components/menu-cn) 以及 [PrimeVue 的菜单键盘交互](https://primevue.org/menubar/)。
- 品牌标志用 `logo`，名称用 `brand`，常用操作放在 `actions`。双侧排列时用 `splitAt` 指向右侧第一项。
- 横排 `Menu` 和 `TopNav` 默认用字色和一条细线标出当前栏目。按住当前项拖动，细线跟随指针，长度随栏目宽度变化。样式参考 [Apple MacBook Air 技术规格页的本地导航](https://www.apple.com.cn/macbook-air/specs/)。开启液态玻璃后，细线换成圆角底板，按住时浮起。
- 横排 `Menu`、`TopNav`、`BottomNav`、`TabsList` 和 `FilterGroup` 共用拖动手势。按住当前项拖动时，文字和图标留在原位。选项卡和筛选组按住时底板放大，筛选项原有的底色暂时隐藏。横排左右拖动，换行后只在本行切换。竖排选项卡和筛选组上下拖动。松手时选中指针下的可用项，落在间隙中就取距离最近的边缘，跳过禁用项和菜单分组按钮。按 Esc 取消。用 `draggable={false}` 关闭拖动。
- 浏览更深的目录用 `Tree`。同一份树数据复用数组引用，光标移动与选中分开。输入框允许任意内容时用 `AutoComplete`，中文输入完成后再展示匹配项。
- 独立预览用 `ScrollArea` 限制滚动范围。`Anchor` 和 `BackTop` 使用最近的区域。点击目录和返回按钮都应保留文档的地址和滚动位置。
- 页面需要自绘滚动条时，在应用根部放一个 `<Scrollbar />`。局部在 `ScrollArea` 上设置 `scrollbar={<Scrollbar />}`。默认滚动时显示，常驻用 `visibility="always"`。保留浏览器的滚轮、触控和键盘滚动，避免给整个页面再套定高容器。
- 关闭浮层后焦点回到触发器，页面和嵌套滚动区域保持原位。业务需要指定焦点时，在 `onCloseAutoFocus` 中调用 `event.preventDefault()`，再调用目标元素的 `focus({ preventScroll: true })`。

## 桌面应用

把应用拆成导航、工具与工作区。先确定用户反复操作的对象，再决定哪些功能需要一直看得见。产品展示页可用大图，工作区优先确保更多内容同屏可见。

| 场景 | 选择 | 核对方式 |
| --- | --- | --- |
| 文件或笔记 | DrawerLayout，标题与侧栏按钮在左，编辑在右 | 手机上同一组入口悬浮在内容上方。最后一项能滚到标签栏上沿，避开底部安全区 |
| 图片或画布 | Toolbar 按任务分组，覆盖照片时可用 liquid | Tab 进入整组，方向键切换，焦点可见，图标有名称 |
| 设置 | SettingsGroup 包含若干 SettingsRow | 一行一个开关或复选框，标签也可操作。嵌入面板时使用 inset |
| 切换视图 | TabsList，空间有限时使用 size="sm" | 选中指示随内容尺寸调整，手动激活时焦点与选择可分离 |
| 待办和列表 | Stack 按行对齐，行尾保留次要操作 | 鼠标、键盘和触摸都能发现操作，完成状态同时使用文字样式和勾选状态 |

[访达](https://support.apple.com/zh-cn/guide/mac-help/mchlp2605/mac) 与 [Sketch 的 Mac 界面](https://www.sketch.com/docs/interface-and-settings/the-mac-app-interface/) 用来对照工具分组与内容区的空间分配。[系统设置](https://support.apple.com/zh-cn/guide/mac-help/mh15217/mac) 与 [Things](https://culturedcode.com/things/) 提供了两种适合成组项目的处理方式，分别是浅色块和连续列表。首页借鉴 [Mac 照片的调整面板](https://support.apple.com/zh-cn/guide/photos/phtcafe645b6/mac)，在同一画面内操作、比较与还原。

## 表面与运动

| 场景 | 做法 |
| --- | --- |
| 连续文字、表格 | 统一底色和行距，减少分割线 |
| 独立任务 | Card 与 --shadow-sm，使用标题、内容和操作插槽 |
| 悬浮菜单 | --shadow-md |
| 抽屉或对话框 | --shadow-lg，加遮罩，捕获焦点并支持 Esc |
| 照片上的文字、说明 | 毛玻璃 `variant="glass"`，模糊背景以便阅读 |
| 图片上的短标签、工具栏 | 液态玻璃 `variant="liquid"`，保留背景细节，边缘带高光与折射 |

### 阴影

单个 Card、Toolbar 的 `shadow` 默认是 `auto`，可用 `none` 关闭外侧投影。`xs` 适合紧贴背景的控件，`sm` 用在独立卡片上，`md` 和 `lg` 留给悬浮内容。用阴影表示覆盖关系，避免每一行都悬空。参考 [Fluent 2 的层次](https://fluent2.microsoft.design/elevation)和 [Radix Themes 的阴影](https://www.radix-ui.com/themes/docs/theme/shadows)。

调整整站投影时，引入 `zoxui/shadows.css`，在 html 上设置 `data-shadow`。从弱到强依次为 `none`、`soft`、`standard`、`strong`。默认 `standard`。关闭投影保留玻璃高光和键盘焦点提示。

### 玻璃

全局液态玻璃默认关闭。引入 `zoxui/liquid.css` 后，在 html 上添加 `data-liquid` 使用标准档。`data-liquid="soft"` 让高光更柔和，`data-liquid="strong"` 增强边缘高光，背景更清晰。文档站右上角的「外观」会记住上次选择的强度。

移除属性即可关闭全局效果。单独指定 `variant="liquid"` 的组件仍会显示液态玻璃。参考 [Apple 的导航和控件设计](https://developer.apple.com/videos/play/wwdc2025/356/)。

[Apple 的分段控件](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)把选中项放在一条浅色轨道里。[底部页签](https://developer.apple.com/design/human-interface-guidelines/tab-bars)把玻璃留给整条导航。Zox UI 在静止时只用底色标记选中项，按住时才浮起。边缘反光参考 [HarmonyOS 底部页签](https://developer.huawei.com/consumer/cn/doc/design-guides/bottomtab-0000001956787789)，从按住的位置向两侧渐弱。不支持带类型的 CSS attr() 时，反光居中。

Card 和 Toolbar 共用下列参数。对于大段文字和表格，优先使用实色背景。不要叠放两层玻璃。

| 参数 | 范围 | 毛玻璃默认值 | 液态玻璃默认值 |
| --- | --- | --- | --- |
| `blur` 背景模糊 | 0–40 px | 22 | 0.25 |
| `tint` 底色不透明度 | 0–100% | 浅色 73，深色 77 | 浅色 4，深色 7 |
| `saturation` 饱和度 | 0–200% | 100 | 100 |
| `shine` 静态边缘高光强度 | 0–100% | 25 | 70 |
| `refraction` 边缘折射 | 0–24 px | 不适用 | 8 |

液态玻璃的 `foreground="auto"` 依据文字下方的亮度选择黑色或白色，图标一起切换。液态玻璃工具栏的选中底色跟随图标明暗变化。仅对可见的玻璃取样，适用于纯色、常见渐变和同源照片。渐变位置、混合模式和多层叠图会影响估算。视频或跨域照片请直接指定 `light` 或 `dark`。

液态玻璃卡片和工具栏使用静态亮边和 `sm` 外投影。`shine={0}` 关闭亮边，`shadow="none"` 关闭投影。

液态玻璃只在边缘折射。省略 `refraction` 并使用自动配色时，先判断背景是否有纹理，纯色区域跳过折射。手动指定折射距离时使用指定值。照片列表中优先给悬浮工具栏使用玻璃，避免几十张照片同时做折射。要保留底图的清晰度和原色，可设 `blur={0} tint={0} saturation={100}`。照片明暗变化大时，先检查文字对比度，必要时增加底色不透明度。

照片上的短工具栏可从「照片背景」预设开始。卡片里有多行文字或表单时，可用 `<Card variant="liquid" blur={18} tint={46}>`。卡片负责模糊和折射。输入框、选项卡和开关共用这层材质，保持默认外观即可。保留一个主操作，次要操作用 `secondary`。参考 [Apple 对玻璃上控件的示范](https://developer.apple.com/videos/play/wwdc2025/219/) 和 [HarmonyOS 卡片设计](https://developer.huawei.com/consumer/cn/doc/design-guides/system-features-service-widget-0000002087671904/)。

布局参考 [macOS 中的照片搜索](https://support.apple.com/en-gb/guide/mac-help/mchl35c53342/26/mac/26) 和 [HarmonyOS 的花瓣地图与华为阅读](https://consumer.huawei.com/cn/harmonyos-7/)。

调节面板里的「自动」使用当前材质和主题的默认值。拖动滑块可以固定数值，再次点击预设可恢复自动。浏览器支持 SVG 背景滤镜时，液态玻璃用位移图弯折边缘的背景。设为 `refraction={0}` 可以关闭折射。缺少 SVG 背景滤镜时保留模糊和高光，缺少背景滤镜、降低透明度、增强对比度或强制颜色模式下改用实色。参见 [Apple 对液态玻璃的介绍](https://developer.apple.com/videos/play/wwdc2025/219/)、[Web 上的光线折射](https://kube.io/blog/liquid-glass-css-svg/) 和 [MDN 的背景滤镜说明](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter)。

[BottomNav](https://yemaster.github.io/zoxui/components/bottom-nav/) 可独立使用，手机端的 DrawerLayout 也复用它。样式参考 [Apple Music](https://support.apple.com/en-by/guide/iphone/iph0138fb328/26/ios/26) 和[电话](https://support.apple.com/en-ca/126076)。实色和毛玻璃底栏用文字和图标标出当前项。只有液态玻璃底栏会在当前项下显示圆角底板，按住时浮起。整条底栏共用一层折射和边缘反光。系统开启降低透明度时改用实色。液态玻璃默认不模糊，按底栏轮廓生成位移贴图，默认折射距离为 10 像素。只在尺寸或配置变化时更新。实现参考 [CSS 与 SVG 折射实验](https://kube.io/blog/liquid-glass-css-svg/)。不支持背景位移的浏览器保留透明底色和高光。

横排 `Menu` 和 `TabsList` 可用 `floating` 给整组操作加一层悬浮底板。只在局部使用液态玻璃时，先引入 `zoxui/liquid.css`，给组件的父元素设置 `data-liquid=""`。关闭液态玻璃时，横排菜单保留细线，选项卡按住时仍会浮起实色底板。开启液态玻璃后，按住当前项可以看到底板边缘的折射。拖动时保留边缘高光，暂停折射，减少每帧绘制的开销。需要横向滚动时，底板只在行内放大。

开启全局液态玻璃后，吸顶导航、工具栏和浮层会透出下方内容。普通卡片只调整底色和边缘高光。导航的背景与内容共用一个容器，菜单只模糊整块背景，悬停或键盘选择只改变当前项。邮件页把阴影放在操作组上，标题与搜索框之间保留间距。滑块和开关静止时保留实色滑钮。按住滑钮就能透过它看到轨道，降低透明度时仍用实色。参考 [Apple 的 Mac 应用工具栏示例](https://developer.apple.com/videos/play/wwdc2025/310/) 和 [Liquid Glass 的材质选择](https://developer.apple.com/videos/play/wwdc2025/219/)。

### 动效

| 时间变量 | 默认值 | 典型反馈 |
| --- | --- | --- |
| --duration-fast | 100ms | 按钮按下、聚焦、菜单退出 |
| --duration-normal | 160ms | 开关滑动、分段切换、对话框进入、日历翻月 |
| --duration-slow | 240ms | 抽屉展开、进度更新和内容进场 |

在 html 上用 `data-motion` 选择动效。默认 `standard`，时长见上表。`subtle` 缩短到 80、120、180 毫秒，取消回弹。`expressive` 延长到 120、200、280 毫秒，回弹更明显。`off` 直接显示结果。文档站可在右上角「外观」里切换。

进入与退出用 `--ease-out` 和 `--ease-in`，展开用 `--ease-expand`，位置切换用 `--ease-shift`，按压回弹用 `--ease-spring`。详情从原位置展开，返回用 normal，沿原路收回并逐渐露出原条目。下拉菜单沿触发按钮所在的方向展开和收回，靠近窗口边缘时跟随实际弹出方向。拖动时预览指针下的选项，松手后切换到最近的可用项。

用 `<Motion open={open}>` 展开内容，收起完成后卸载。列表进入详情时，按需从 `zoxui/ui/motion` 引入 `usePageTransition`。只让详情从点中的行展开，返回时把焦点还给那一行。标题和底栏留在原位。[查看示例](https://yemaster.github.io/zoxui/components/motion/#example-detail)

选项卡初次显示和容器调整大小时直接定位。选中其他项时移动指示器，新内容淡入。预览、表单或筛选结果复用原面板时，用 `animateContent={false}` 保持面板静止。竖排线形选项卡默认把指示线放在文字起始侧，正文首行与第一项对齐。开启液态玻璃后，选项卡和筛选组都用圆角底板标出当前项。

系统要求减少动效时，时长变量归零，选中、错误和焦点状态保持可见。降低透明度时将玻璃换为实色。动效与分组参考 [macOS 设计](https://developer.apple.com/design/human-interface-guidelines/designing-for-macos)、[工具栏](https://developer.apple.com/design/human-interface-guidelines/toolbars)、[动效](https://developer.apple.com/design/human-interface-guidelines/motion)、[弹簧动画](https://developer.apple.com/videos/play/wwdc2023/10158/) 与 [Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/)。

## 布局依据

| 页面 | 同类案例 | 在 Zox UI 中的应用 |
| --- | --- | --- |
| 产品首页 | [Apple AirPods Max](https://www.apple.com.cn/airpods-max/)、[B&O Beoplay H100](https://www.bang-olufsen.com/en/us/headphones/beoplay-h100) | 首屏突出产品，选色保留主体位置。定价和购买相邻，技术规格单独切换。 |
| 图库导航 | [Unsplash](https://unsplash.com/)、[Pexels](https://www.pexels.com/) | 分类和搜索常驻，图片按比例穿插排布，放大后支持键盘翻页。 |
| 登录注册 | [shadcn/ui Login 04](https://ui.shadcn.com/blocks/login#login-04)、[Unsplash](https://unsplash.com/login)、[Dribbble](https://dribbble.com/session/new) | 桌面对半分栏，手机宽度改用横幅，账号入口围绕同一份表单展开。 |
| 管理后台 | [Shopify](https://help.shopify.com/en/manual/reports-and-analytics/shopify-reports/overview-dashboard)、[Stripe](https://docs.stripe.com/dashboard/basics)、[shadcn/ui Dashboard](https://ui.shadcn.com/examples/dashboard) | 一次选定周期，指标和趋势同步更新。由概览进入列表，查看订单后保留筛选。 |
| 邮件工作区 | [Apple 邮件](https://support.apple.com/zh-cn/guide/mail/welcome/mac)、[Linear Inbox](https://linear.app/docs/inbox)、[Things](https://culturedcode.com/things/) | 并排展示邮箱、列表和正文。邮箱名与工具栏同行，用 18 像素半粗体。手机采用[悬浮标签栏](https://developer.apple.com/design/human-interface-guidelines/tab-bars)，列表与正文延伸到屏幕底边。 |
| 使用手册 | [Mintlify](https://www.mintlify.com/docs/quickstart)、[Resend](https://resend.com/docs/send-with-nodejs)、[Stripe API](https://docs.stripe.com/api) | 左侧分组导航，右侧章节定位，每个步骤就近放置示例和语言切换。 |

布局预览一次展示一页，站点顶部保留通用导航。切换布局保持同一预览窗口，查看源码和切换设备保留当前示例状态。实际业务中用真实数据替换演示内容，避免无操作的占位按钮。

## 组件文档

| 阅读任务 | 文档参考 | Zox UI 的做法 |
| --- | --- | --- |
| 按场景学习 | [Naive UI 按钮](https://www.naiveui.com/zh-CN/components/button)、[Naive UI 标签页](https://www.naiveui.com/zh-CN/components/tabs) | 同页并列基础用法和独立进阶示例。每个示例有锚点、源码和复制按键。API 表集中说明类型与默认值。 |
| 试出合适的配置 | [Mantine Button](https://mantine.dev/core/button/)、[Storybook Controls](https://storybook.js.org/docs/essentials/controls) | 先选常用场景，再调单项参数。预览和复制的 TSX 使用同一份配置。 |
| 查属性和事件 | [Ant Design Button](https://ant.design/components/button-cn/)、[Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) | 按子组件整理名称、类型、默认值和说明，标明必填条件，给出键盘操作。 |
| 开始写代码 | [shadcn/ui Button](https://ui.shadcn.com/docs/components/button) | 保留一个可独立运行的用法示例，提供直接添加到项目的命令。 |

文本类示例可引用常见动画的短台词，先核对作品、角色和译文，再补充[出处](THIRD_PARTY_NOTICES.md#示例台词)。操作名称、校验规则和错误提示要与实际行为一致。文档侧栏始终可用，加载状态限定在目标示例内。

配置面板只放适合现场调节的选项。事件、受控状态和组合方式在 API 表与用法示例中说明。示例的初始值可以与组件默认值不同，例如卡片预览使用毛玻璃，省略 variant 时仍为默认卡片。表中「—」表示该项没有固定默认值。

## 设计系统参考

[Apple 材质](https://developer.apple.com/design/human-interface-guidelines/materials) 和 [HarmonyOS 服务卡片](https://developer.huawei.com/consumer/cn/doc/design-guides/system-features-service-widget-0000002087671904/) 用于确定透明表面的使用场景。[Fluent 2 阴影](https://fluent2.microsoft.design/elevation) 影响阴影级别与方向。[Material 3](https://developer.android.com/develop/ui/compose/designsystems/material3) 用于组织颜色角色与配对的前景色。具体尺寸和色值均为 Zox UI 的设计选择。
