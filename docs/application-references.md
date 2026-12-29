# 输入框与玻璃的应用参考

对照了 9 款 macOS 应用和 7 款 HarmonyOS 应用的公开界面。图中能看到搜索框、文字和浮层的相对位置。静态截图无法说明鼠标悬停的过程。导航与分段控件的切换参考了公开演示。

## 导航与材质

[Apple 产品页](https://www.apple.com.cn/macbook-air/specs/)把当前栏目放在细线上方。Zox UI 的普通横排导航沿用这个层级，底栏用文字和图标强调当前页。开启液态玻璃后，导航、选项卡和筛选组共用一块可拖动的选中板。

[Apple 的 Liquid Glass 示例](https://developer.apple.com/videos/play/wwdc2025/219/)和[HarmonyOS 沉浸光感](https://developer.huawei.com/consumer/cn/doc/HarmonyOS-Guides/arkts-immersive-light-sense-component-adaptation/)都值得对照按压前后的变化。控件的反馈集中在明暗边缘，松手后恢复。悬浮层参考 [Fluent 2 的层级](https://fluent2.microsoft.design/elevation)，阴影强度可独立设置。

## macOS

前六项见 [Apple 的 macOS Tahoe 26 实图](https://www.apple.com/newsroom/2025/06/macos-tahoe-26-makes-the-mac-more-capable-productive-and-intelligent-than-ever/)。后三项来自对应的 Mac 使用手册。

| 应用 | 画面中的细节 | 在 Zox UI 中的用法 |
| --- | --- | --- |
| Safari | 地址栏占据工具栏中间，左右两组按钮各自收拢 | 用 Toolbar 分组，减少贯穿整行的底色 |
| 信息 | 日落照片上，搜索和消息输入区都有独立的可读底色 | 让搜索区承载玻璃，输入框用 plain |
| 音乐 | 播放控制条跨过多张不同颜色的封面 | 一组操作共用一个背景滤镜 |
| 电话 | 搜索留在右上角，联系人和通话列表占据主要空间 | 在紧凑工具区使用 sm |
| 备忘录 | 工具靠上，笔记正文保留连续的阅读区域 | 编辑区沿用页面底色 |
| 快捷指令 | 右栏的搜索框紧靠动作列表 | 搜索结果就近更新，保留输入焦点 |
| [访达](https://support.apple.com/zh-cn/guide/mac-help/mh15155/26/mac/26) | 搜索框右端是清除按钮，搜索范围在下一行 | 清空按钮固定在输入框末端 |
| [邮件](https://support.apple.com/zh-cn/guide/mail/mlhlp1003/16.0/mac/26) | 输入时，分组建议浮在搜索框下方 | 建议面板与输入框分别控制层次 |
| [照片](https://support.apple.com/en-gb/guide/mac-help/mchl35c53342/26/mac/26) | 照片墙上方的搜索框在编辑时有清晰的焦点提示 | 聚焦保留底色，用光标和柔和阴影提示位置 |

## HarmonyOS

前两项见 [HarmonyOS 6 的影像示例](https://consumer.huawei.com/cn/harmonyos-6/)。后五项见 [HarmonyOS 7 的应用展示](https://consumer.huawei.com/cn/harmonyos-7/)。

| 应用 | 画面中的细节 | 在 Zox UI 中的用法 |
| --- | --- | --- |
| 图库 | 人像精修工具靠近画面边缘，照片留在中央 | 工具集中到一侧，避免遮挡主体 |
| 相机 | 变焦刻度叠在取景画面下沿，快门单独放置 | 只给叠在图像上的操作加玻璃 |
| 花瓣地图 | 地图下方透出道路和地标的颜色，近处操作仍能辨认 | 照片上的搜索框靠下放，轻度模糊背景 |
| 华为浏览器 | 文章正文占大部分空间，常用动作收在底部 | 阅读区保留实色，控制工具栏高度 |
| 华为音乐 | 搜索与首页标题同排，底部是独立播放控件 | 搜索和播放分别处理，不让输入影响整个页面 |
| 华为视频 | 深色海报上用浅色图标，搜索与片单层次分明 | 按背景亮度切换文字与图标 |
| 华为阅读 | 搜索、分类、书架各占一行，封面间用空隙区分 | 搜索和筛选分开，避免重复描边 |

## 选项卡

参考 [Apple 分段控件](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) 和 [HarmonyOS 分段按钮](https://developer.huawei.com/consumer/cn/doc/design-guides/segmentbutton-0000001929853292/)。同一组保持统一的标签形式，图标与文字对齐。少量短标签采用等宽分段，长栏目用短线标明位置。

- [切换搜索范围](https://yemaster.github.io/zoxui/components/tabs/#example-controlled)时，选中板移动，输入内容留在原位。
- [垂直排列](https://yemaster.github.io/zoxui/components/tabs/#example-vertical)将指示线放在图标外侧。按下方向键，焦点跳过禁用项，正文首行保持对齐。
- [交互配置](https://yemaster.github.io/zoxui/components/tabs/#playground)可切换排列、尺寸、图标与键盘激活方式。窄屏上只滚动标签栏。

## 导航与分段动效

| 官方演示 | 交互反馈 | 在 Zox UI 中的用法 |
| --- | --- | --- |
| [Apple 播客 · WWDC25 10:06](https://developer.apple.com/videos/play/wwdc2025/102/?time=606) | 按住底栏首项，选中板浮起，滑过中间一项后落在末项。右侧搜索按钮保持原位 | 横排导航只移动选中板，标志和操作区留在原位 |
| [Apple 分段控件 · WWDC25 1:13](https://developer.apple.com/videos/play/wwdc2025/323/?time=73) | 滑动时选中板略微放大，边缘折射出下方的文字，停稳后恢复原有大小 | 把形变限制在选中板上，标签保持对齐 |
| [华为 Navigation 示例 20](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/ts-basic-components-navigation/) | 滚动时图标随背景反色 | 根据背景亮度调整液态玻璃上的文字和图标颜色 |

另见 [Apple Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/) 和 [HarmonyOS 底部页签设计指南](https://developer.huawei.com/consumer/cn/doc/design-guides/bottomtab-0000001956787789)。

## 交互验证

- [导航菜单](https://yemaster.github.io/zoxui/components/menu/#example-drag)可拖动选中板。跨过两项后松手，检查内容是否只切换一次。拖动时按 Esc，选中板应回到原位。
- [输入框](https://yemaster.github.io/zoxui/components/input/)可对照悬停、聚焦、只读和禁用状态。
- [搜索照片](https://yemaster.github.io/zoxui/components/search-input/#example-photo)可输入「雪山」，按 Esc 清空后继续输入。搜索框和结果共用一层玻璃。
- [卡片](https://yemaster.github.io/zoxui/components/card/#playground)和[工具栏](https://yemaster.github.io/zoxui/components/toolbar/#playground)提供「全透」和「照片背景」两种用法。后者把模糊设为 6px，底色不透明度设为 18%。
- [材质对照](https://yemaster.github.io/zoxui/design/#material)可切换照片、纯白、浅灰和深色背景。拖动照片亮度滑块，检查液态玻璃上的文字是否随背景切换深浅。
