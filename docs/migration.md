# 公开页面迁移准备

只读对照 NebuCTF 可公开查看的页面，以下为本地组件库的适配范围。示例使用独立的课程、日程和统计数据。未接入业务数据、登录后页面或验证流程。

| 页面 | 对应组件 | 要保留的交互 |
| --- | --- | --- |
| 首页与日程 | TopNav、Card、Calendar、Avatar | 导航选择过渡，日历翻月，用 modifiers.marked 标记活动日，文字同步说明活动时间 |
| 练习与题单 | SearchInput、FilterGroup、Grid、Badge、Pagination | 输入法选词不触发搜索，清空回到搜索框，条件变化回第一页，窄屏收起页码 |
| 比赛 | Tabs、Card、Badge、Empty | 区分状态和空结果，面板内保留表单与焦点 |
| 排行 | Table、Avatar、Distribution、Popover | 比例变化平滑过渡，数量可通过文字读取，无数据时展示占位说明 |
| 知识库 | DocsLayout、Accordion、Sheet | 桌面目录与移动抽屉，关闭后回到触发位置 |
| 登录与注册 | AuthLayout、Label、Input、PasswordInput、Checkbox | 密码显隐保持焦点，输入错误关联文字，提交有等待与重试 |
| 列表等待与失败 | Skeleton、Spinner、Alert、Empty、Button | 等待时保留占位，失败可重试，查无结果可清除筛选 |

## 组件选型

这次按任务核对了 [Naive UI 的导出列表](https://github.com/tusen-ai/naive-ui/blob/main/src/components.ts)、[shadcn/ui](https://ui.shadcn.com/docs/components)、[Ant Design](https://ant.design/components/overview/) 和 [Material UI](https://mui.com/material-ui/all-components/)。下表区分可直接使用的组件、需要组合的场景和当前限制。

| 场景 | 使用方式 | 适用范围 |
| --- | --- | --- |
| 单选日期 | [DatePicker](https://yemaster.github.io/zoxui/components/date-picker/#example-form) | 表单按本地日期提交。日期范围、多选和常驻日历用 Calendar |
| 数量与步长 | [NumberInput](https://yemaster.github.io/zoxui/components/number-input/#example-step) | 支持小数和清空。学号、手机号用 Input，保留开头的零 |
| 页面层级 | [Breadcrumb](https://yemaster.github.io/zoxui/components/breadcrumb/#example-compact) | 窄屏收起中间路径，保留当前页。两级目录可直接用 DocsLayout |
| 多步任务 | [Steps](https://yemaster.github.io/zoxui/components/steps/#example-change) | current 由页面维护，提交条件和校验交给表单。同级视图用 Tabs |
| 结果与重试 | [Alert](https://yemaster.github.io/zoxui/components/alert/#example-action) | 持续显示时可带重试操作，短时反馈用 toast |
| 等待 | [Spinner](https://yemaster.github.io/zoxui/components/spinner/) | 局部等待。按钮自带 loading，已知进度用 Progress，页面占位用 Skeleton |
| 简短确认 | [Popconfirm](https://yemaster.github.io/zoxui/components/popconfirm/#example-destructive) | 按钮旁确认一次操作。需要填写内容、核对多项信息时用 Dialog |

### 尚未覆盖的场景

- 可搜索的多选框。目前 Select 支持按键定位，FilterGroup 适合少量条件。需要远程搜索、已选项标签和多选键盘操作时，还缺独立的 Combobox。
- 上传队列。Input 支持选择文件，Progress 和 Alert 可组合出进度与重试提示。拖放、批量取消、断点续传需要结合业务上传接口。
- 多层树和虚拟列表。DrawerLayout 与 DocsLayout 适合浅层目录。Grid 的 estimatedItemHeight 能延后屏外排版，仍会挂载节点。大数据优先用已支持的分页。

## 可运行的组合

安装组件库后，在目标工程生成带独立样式依赖的本地示例。

```sh
npx --no-install zoxui add pagination CourseList.tsx --example=composition --on-demand
npx --no-install zoxui show calendar --example=events --on-demand
```

[筛选与分页](https://yemaster.github.io/zoxui/components/pagination/#example-composition) 演示本地小数据集。接入服务端分页时，将筛选条件、页码交给已有查询层，并将返回的当前页直接渲染。避免对服务器已分页的数组二次切片。

[日历](https://yemaster.github.io/zoxui/components/calendar/#example-events)、[排行分布](https://yemaster.github.io/zoxui/components/distribution/)、[密码框](https://yemaster.github.io/zoxui/components/password-input/) 分别提供独立用法。主题、样式与动效统一由组件包管理。
