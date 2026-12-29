import alert from './additions/alert.ts'
import breadcrumb from './additions/breadcrumb.ts'
import datePicker from './additions/date-picker.ts'
import numberInput from './additions/number-input.ts'
import popconfirm from './additions/popconfirm.ts'
import spinner from './additions/spinner.ts'
import steps from './additions/steps.ts'
import searchInput from './additions/search-input.ts'
import passwordInput from './additions/password-input.ts'
import menu from './additions/menu.ts'
import bottomNav from './additions/bottom-nav.ts'
import anchor from './additions/anchor.ts'
import backTop from './additions/back-top.ts'
import scrollArea from './additions/scroll-area.ts'
import tree from './additions/tree.ts'
import autoComplete from './additions/auto-complete.ts'
import filterGroup from './additions/filter-group.ts'
import pagination from './additions/pagination.ts'
import empty from './additions/empty.ts'
import skeleton from './additions/skeleton.ts'
import distribution from './additions/distribution.ts'

export interface ComponentInfo {
  slug: string
  name: string
  title: string
  group: string
  aliases?: string[]
  description: string
  props: { name: string; type: string; default?: string; required?: boolean; description: string }[]
  tips?: string[]
  keyboard?: [string, string][]
}

function prop(name: string, type: string, description: string, initial?: string) {
  return { name, type, description, default: initial }
}

function required(name: string, type: string, description: string) {
  return { name, type, description, required: true }
}

const buttonVariants = '"default" | "secondary" | "ghost" | "destructive" | "outline" | "link" | null'
const buttonSizes = '"sm" | "default" | "lg" | "icon-sm" | "icon" | "icon-lg" | null'
const spacing = '0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16'
const ariaInvalid = 'boolean | "true" | "false" | "grammar" | "spelling"'
const asChild = prop('asChild', 'boolean', '把属性和样式传给子元素。只能放一个子元素。', 'false')
const disabled = prop('disabled', 'boolean', '禁用控件。', 'false')
const materialProps = [
  prop('shadow', '"auto" | "none" | "xs" | "sm" | "md" | "lg"', '控制外侧的阴影。auto 沿用当前外观，none 去掉阴影，保留玻璃高光。', 'auto'),
  prop('foreground', '"auto" | "light" | "dark"', '液态玻璃上的文字与图标。默认跟随背景明暗。视频或跨域图片上可指定浅色或深色。', 'auto'),
  prop('blur', 'number', '背景模糊半径，范围 0–40px。', '毛玻璃 22，液态玻璃 0.25'),
  prop('tint', 'number', '底色不透明度，范围 0–100%。设为 0 时底色完全透明。', '毛玻璃 73/77，液态玻璃 4/7（浅色/深色）'),
  prop('saturation', 'number', '背景饱和度，范围 0–200%。100 保留原色。只设置 blur 或 saturation 时，另一项取默认值。', '100'),
  prop('shine', 'number', '玻璃边缘的高光强度，范围 0–100%。设为 0 可关闭高光。', '毛玻璃 25，液态玻璃 70'),
  prop('refraction', 'number', '液态玻璃边缘的折射距离，范围 0–24px。默认在纯色背景上不折射。指定数值后，所有背景都使用这个距离。设为 0 可关闭折射。浏览器需要支持 SVG 背景滤镜。', '液态玻璃 8'),
]
const fieldName = prop('name', 'string', '提交表单时的字段名。')
const fieldId = prop('id', 'string', '控件的 id，需与 Label 的 htmlFor 一致。')
const form = prop('form', 'string', '关联的表单 id。控件可以放在表单外。')
const fieldRequired = prop('required', 'boolean', '提交表单前必须填写或选中。', 'false')
const validation = [
  prop('aria-invalid', ariaInvalid, '设为 true 时显示错误状态。'),
  prop('aria-describedby', 'string', '提示或错误信息的 id，多个 id 用空格隔开。'),
]
const fieldSizes = '"sm" | "default" | "lg"'
const fieldVariant = (name: string) => prop(name, '"filled" | "plain"', 'filled 带底色，plain 背景透明。悬停和聚焦时底色不变。', 'filled')
const fieldValue = 'string | number | readonly string[]'
const textField = (element: 'HTMLInputElement' | 'HTMLTextAreaElement') => [
  fieldVariant('variant'),
  prop('size', element === 'HTMLInputElement' ? fieldSizes + ' | number' : fieldSizes,
    element === 'HTMLInputElement' ? 'sm、default、lg 分别高 32、40、48px。数字会传给原生 size 属性。' : '调整字号和内边距。初始行数由 rows 决定。', 'default'),
  prop('value', fieldValue, '当前值（受控）。文本框为空时传空字符串。'),
  prop('defaultValue', fieldValue, '初始值（非受控）。'),
  prop('onChange', 'ChangeEventHandler<' + element + '>', '内容变化时调用。用 event.currentTarget.value 读取文本。'),
  prop('onBlur', 'FocusEventHandler<' + element + '>', '失去焦点时调用，可在此校验输入。'),
  prop('placeholder', 'string', '内容为空时显示的提示。'),
  fieldId,
  fieldName,
  form,
  prop('autoComplete', element === 'HTMLInputElement' ? 'HTMLInputAutoCompleteAttribute' : 'string', '浏览器自动填充的内容类型，如 email。'),
  prop('minLength', 'number', '最小长度。是否允许留空由 required 决定。'),
  prop('maxLength', 'number', '最大长度，按 UTF-16 码元计数。'),
  fieldRequired,
  prop('readOnly', 'boolean', '只读，仍可聚焦、复制和提交。', 'false'),
  disabled,
  ...validation,
]
const toggleField = [
  fieldId,
  fieldName,
  prop('value', fieldValue, '选中时随表单提交的值。', 'on'),
  form,
  fieldRequired,
  disabled,
]
const selection = [
  prop('value', 'string', '当前选项的值（受控）。'),
  prop('defaultValue', 'string', '初始选项的值（非受控）。'),
  prop('onValueChange', '(value: string) => void', '切换选项时调用。'),
]
const orientation = '"horizontal" | "vertical"'
const direction = prop('dir', '"ltr" | "rtl"', '阅读方向，决定左右方向键的顺序。', 'ltr')
const loop = prop('loop', 'boolean', '允许焦点在首尾项之间循环。', 'true')
const disclosure = [
  prop('open', 'boolean', '是否打开（受控）。'),
  prop('defaultOpen', 'boolean', '初始是否打开（非受控）。', 'false'),
  prop('onOpenChange', '(open: boolean) => void', '请求打开或关闭时调用。'),
]
const modal = prop('modal', 'boolean', '打开后禁止操作面板外的内容。', 'true')
const trigger = (component: string) =>
  prop(component + 'Trigger.asChild', 'boolean', '直接用子元素触发，避免嵌套按钮。', 'false')
const closeButton = (component: string) =>
  prop(component + 'Close.asChild', 'boolean', '用子元素作为关闭按钮。', 'false')
const portal = (content: string) =>
  prop(content + '.container', 'Element | DocumentFragment | null', '浮层挂载的节点。', 'document.body')
const escapeKey = (content: string) =>
  prop(content + '.onEscapeKeyDown', '(event: KeyboardEvent) => void', '按 Esc 时调用，可用 preventDefault() 阻止关闭。')
const closeFocus = (content: string) =>
  prop(content + '.onCloseAutoFocus', '(event: Event) => void', '面板关闭后，恢复焦点前调用。')
const panelEvents = (content: string) => [
  prop(content + '.onOpenAutoFocus', '(event: Event) => void', '面板打开后，自动聚焦前调用。可用 preventDefault() 取消自动聚焦。'),
  closeFocus(content),
  escapeKey(content),
  prop(content + '.onInteractOutside', '(event: PointerDownOutsideEvent | FocusOutsideEvent) => void', '在面板外按下鼠标、触摸屏幕或移动焦点时调用。可用 preventDefault() 阻止关闭。'),
]
const closeControl = (content: string) => [
  prop(content + '.showCloseButton', 'boolean', '显示关闭按钮。', 'true'),
  prop(content + '.closeLabel', 'string', '关闭按钮的无障碍名称。', '关闭'),
  portal(content),
  ...panelEvents(content),
]
const side = '"top" | "right" | "bottom" | "left"'
const align = '"start" | "center" | "end"'
const floating = (content: string, direction = 'bottom', alignment = 'center', padding = '12') => [
  prop(content + '.side', side, '浮层相对触发器的首选位置。', direction),
  prop(content + '.align', align, '与触发器的对齐方式。', alignment),
  prop(content + '.sideOffset', 'number', '浮层与触发器的间距，单位为像素。', '6'),
  prop(content + '.alignOffset', 'number', '沿对齐方向偏移的像素数。', '0'),
  prop(content + '.avoidCollisions', 'boolean', '靠近边缘时自动调整位置。', 'true'),
  prop(content + '.collisionPadding', 'number | Partial<Record<Side, number>>', '浮层与边界的最小间距，单位为像素。可分别设置四边。', padding),
]
const dialogKeys: [string, string][] = [
  ['Enter / Space', '焦点在触发按钮上时，打开面板。'],
  ['Tab / Shift + Tab', '在模态面板内向前或向后移动焦点。'],
  ['Esc', '关闭面板，焦点回到触发按钮。'],
]

export const componentData: ComponentInfo[] = [
  {
    slug: 'button', name: 'Button', title: '按钮', group: '基础',
    description: '点击按钮可以保存修改、删除文件，也可以打开链接。',
    props: [
      prop('variant', buttonVariants, '按钮样式。', 'default'),
      prop('size', buttonSizes, 'sm、default、lg 分别高 32、40、48px。icon 系列宽高相同。', 'default'),
      prop('type', '"button" | "submit" | "reset"', '原生按钮的类型。提交表单时设为 submit。', 'button'),
      prop('loading', 'boolean', '显示加载图标，保留文字并禁止重复点击。', 'false'),
      disabled,
      asChild,
      prop('children', 'ReactNode', '按钮内容。使用 asChild 时需传入一个元素。'),
      prop('aria-label', 'string', '纯图标按钮的操作名称，如“收藏”。'),
      prop('aria-pressed', 'boolean | "true" | "false" | "mixed"', '切换按钮是否处于按下状态。'),
      prop('onClick', 'MouseEventHandler<HTMLButtonElement>', '点击按钮或按键激活时调用。'),
      form,
    ],
    keyboard: [
      ['Enter / Space', '激活当前的原生按钮。'],
      ['Enter', '打开 asChild 中的链接。'],
    ],
    tips: [
      '同一组按钮只留一个主按钮。次要操作用 secondary 或 ghost，删除用 destructive。',
      '跳转到其他页面时，用 <Button asChild> 包住链接。',
    ],
  },
  {
    slug: 'stack', name: 'Stack', title: '堆叠布局', group: '基础',
    description: '把几个元素排成一行或一列，给它们留出相同的间距。',
    props: [
      prop('direction', '"row" | "column"', 'row 横排，column 竖排。', 'column'),
      prop('gap', spacing, '子元素之间的间距。每级 4px。', '3'),
      prop('align', '"start" | "center" | "end" | "stretch"', '交叉轴上的对齐方式。横排时控制上下对齐。', 'stretch'),
      prop('justify', '"start" | "center" | "end" | "between"', '主轴上的对齐方式。between 将剩余空间均分到各项之间。', 'start'),
      prop('wrap', 'boolean', '空间不足时换行。', 'false'),
      prop('width', '"full"', '占满父级可用宽度。'),
      prop('maxWidth', '"xs" | "sm" | "md" | "lg" | "xl"', '宽度上限依次为 240、320、448、640、880px。'),
      prop('children', 'ReactNode', '按 direction 排列的子元素。'),
    ],
    tips: ['标签与输入框之间用 gap={2}，同组字段之间用 gap={4}，组与组之间用 gap={6} 或 gap={8}。'],
  },
  {
    slug: 'grid', name: 'Grid', title: '自适应网格', group: '基础',
    description: '网格会根据可用宽度自动换行。缩窄窗口，看看一行能放下几张卡片。',
    props: [
      prop('minWidth', '"xs" | "sm" | "md" | "lg"', '每列的最小宽度依次为 160、240、320、448px。容器更窄时，单列占满容器。', 'sm'),
      prop('gap', spacing, '行间距和列间距。每级 4px。', '4'),
      prop('estimatedItemHeight', 'number', '长列表中单个项目的预估高度，单位 px。大于 0 时，浏览器可推迟屏幕外内容的布局和绘制。', '0'),
      prop('children', 'ReactNode', '每个直接子元素占一格。'),
    ],
    tips: [
      '默认每列至少宽 240px，列间距为 16px。容器宽度达到 496px 时就能排下两列。',
      '长列表里各张卡片的高度相近时，可以给 estimatedItemHeight 传一个估计值。卡片里有吸顶元素或浮层要超出卡片边缘时，请保留默认值。',
    ],
  },
  {
    slug: 'text', name: 'Text', title: '文本', group: '基础',
    description: '分别设置标题、正文和说明文字的字号、字重与颜色。',
    props: [
      prop('as', '"span" | "p" | "strong" | "small" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6"', '渲染的 HTML 标签，不影响字号。', 'span'),
      prop('size', '"xs" | "sm" | "md" | "lg" | "xl" | "2xl"', '字号和行高约为 12/18、14/22、16/24、18/26、22/32、30/40px。', 'md'),
      prop('weight', '"regular" | "medium" | "semibold" | "bold"', '字重依次为 400、500、600、700。', '标题与 strong 为 600，其余继承'),
      prop('tone', '"default" | "muted" | "primary" | "success" | "destructive"', '文字颜色，随主题变化。', 'default'),
      prop('children', 'ReactNode', '文本内容，可包含链接等行内元素。'),
    ],
    tips: ['用 as 指定标题层级，用 size 调整字号。正文用 md，说明用 sm，小标题用 lg，章节标题用 xl，页面标题用 2xl。'],
  },
  scrollArea,
  {
    slug: 'motion', name: 'Motion', title: '动效', group: '基础',
    description: '展开和收起内容，或从列表进入详情。',
    props: [
      prop('open', 'boolean', '传入后按内容高度展开和收起，收起结束后卸载。省略时使用 effect 播放入场动画。'),
      prop('effect', '"fade" | "slide-up" | "scale" | "slide-in" | "slide-down"', '依次为淡入、上移、放大、从左移入和下移。', 'fade'),
      prop('duration', '"fast" | "normal" | "slow"', '标准动效下依次为 100、160、240 毫秒。', '入场 slow，展开 normal，收起 fast'),
      prop('children', 'ReactNode', '播放入场动画的内容。'),
      prop('onAnimationStart', 'AnimationEventHandler<HTMLDivElement>', '入场开始时调用。设置 open 后，展开和收起不会触发此事件。'),
      prop('onAnimationEnd', 'AnimationEventHandler<HTMLDivElement>', '入场结束时调用。设置 open 后，展开和收起不会触发此事件。子元素的动画事件会冒泡到这里。'),
    ],
    tips: [
      '用 usePageTransition<T>() 在同一页内打开详情。把 list 和 detail 分别展开到同一个 Grid 里的列表和详情卡片上。',
      '点击一行时调用 open(value, event.currentTarget)。item 是选中的数据，未打开时为 null。调用 back() 或按 Esc 返回，焦点会回到原来那一行。',
      '修改 Motion 的 key 可以重播动画，但也会清空子组件的状态。如果要保留已经填写的内容，请把表单状态放在 Motion 外面。',
      '开启「减少动态效果」后，内容会直接显示。请确保即使没有触发 onAnimationEnd，用户也能继续操作。',
    ],
  },
  {
    slug: 'input', name: 'Input', title: '输入框', group: '表单',
    description: '填写姓名、邮箱等单行内容。提交表单时，浏览器可以帮你检查格式。',
    props: [
      prop('type', 'HTMLInputTypeAttribute', '原生输入类型，如 email、password 或 search。', 'text'),
      ...textField('HTMLInputElement'),
      prop('pattern', 'string', '校验输入的正则表达式，省略两端的斜杠。'),
      prop('min', 'string | number', '数值或日期的下限。'),
      prop('max', 'string | number', '数值或日期的上限。'),
      prop('step', 'string | number', '数值或日期的步长。传 "any" 取消步长限制。'),
    ],
    tips: [
      '用 Label 写清楚要填什么。如果格式有误，设置 aria-invalid，再用 aria-describedby 关联错误提示。',
      '即使 type="number"，event.currentTarget.value 仍是字符串。要读取数值，请用 event.currentTarget.valueAsNumber。',
    ],
  },
  searchInput,
  autoComplete,
  passwordInput,
  numberInput,
  {
    slug: 'textarea', name: 'Textarea', title: '多行输入框', group: '表单',
    description: '写备注、摘录台词时，按回车就能换行。',
    props: [
      prop('resize', '"vertical" | "none"', 'vertical 允许拖动调整高度，none 禁止拖动。', 'vertical'),
      prop('rows', 'number', '初始可见行数。实际高度不会低于 4em。', '2'),
      ...textField('HTMLTextAreaElement'),
      prop('cols', 'number', '原生文本框宽度，以字符数计。实际宽度随容器变化。', '20'),
      prop('wrap', 'string', 'soft 只在显示时自动换行。hard 会把自动换行一并提交，需指定 cols。', 'soft'),
    ],
    tips: ['设置 maxLength 后，可以在输入框下方显示已输入的字数和字数上限。'],
  },
  {
    slug: 'label', name: 'Label', title: '表单标签', group: '表单',
    description: '点击标签就能在对应的输入框里打字。开关和复选框也可以点标签来切换。',
    props: [
      prop('htmlFor', 'string', '关联控件的 id。'),
      prop('children', 'ReactNode', '标签文字，也可包含一个表单控件。'),
      asChild,
      prop('Input.readOnly', 'boolean', '只读内容仍可复制。', 'false'),
      prop('Input.type', 'HTMLInputTypeAttribute', '输入框的原生类型。', 'text'),
      prop('Input.placeholder', 'string', '内容为空时显示的提示。'),
      prop('Input.defaultValue', fieldValue, '输入框的初始值。'),
      prop('Input.required', 'boolean', '提交表单前必须填写此字段。', 'false'),
      prop('Input.disabled', 'boolean', '禁用关联输入框。', 'false'),
    ],
    tips: [
      '用 useId 生成一个 id，同时传给控件的 id 和 Label 的 htmlFor。如果控件放在 Label 里面，就可以省略 htmlFor。',
      '把 required 和 disabled 设在控件上。',
    ],
  },
  {
    slug: 'checkbox', name: 'Checkbox', title: '复选框', group: '表单',
    description: '可以同时勾选多项。只选了一部分时，「全选」框里会显示一条短横线。',
    props: [
      prop('checked', 'boolean | "indeterminate"', '当前勾选状态（受控）。indeterminate 表示部分选中。'),
      prop('defaultChecked', 'boolean | "indeterminate"', '初始勾选状态。', 'false'),
      prop('onCheckedChange', '(checked: boolean | "indeterminate") => void', '勾选状态改变时调用。'),
      ...toggleField,
      ...validation,
      prop('Label.children', 'ReactNode', '用 Label 包住复选框和文字，点击文字也能勾选。'),
    ],
    keyboard: [['Space', '切换勾选状态。部分选中时变为选中。']],
    tips: ['根据勾选的数量更新「全选」框。只勾选了一部分时，将 checked 设为 "indeterminate"。判断是否全选时，用 checked === true。'],
  },
  {
    slug: 'settings-group', name: 'SettingsGroup', title: '设置组', group: '表单',
    description: '把相关设置放在一起，每行一项。点击这一行的任意位置都能切换开关或复选框。',
    props: [
      prop('variant', '"default" | "inset"', '默认独立显示。嵌入其他面板时用 inset。', 'default'),
      prop('aria-label', 'string', '设置组的名称。'),
      prop('aria-labelledby', 'string', '当页面上已有组标题时，填入标题的 id。'),
      prop('children', 'ReactNode', '一组 SettingsRow。'),
      required('SettingsRow.label', 'ReactNode', '设置项名称。'),
      required('SettingsRow.children', 'ReactElement', '每行放一个控件。checked、disabled 和事件回调都设在控件上。'),
      prop('Checkbox.checked', 'boolean | "indeterminate"', '当前勾选状态。indeterminate 表示部分选中。'),
      prop('Checkbox.defaultChecked', 'boolean | "indeterminate"', '初始勾选状态。', 'false'),
      prop('Checkbox.disabled', 'boolean', '禁用复选框。', 'false'),
      prop('Switch.checked', 'boolean', '开关的当前状态。'),
      prop('Switch.defaultChecked', 'boolean', '开关的初始状态。', 'false'),
      prop('Switch.size', '"sm" | "default" | "lg"', '开关尺寸。', 'default'),
      prop('Switch.disabled', 'boolean', '禁用开关。', 'false'),
    ],
    tips: ['同一行还要放链接、菜单或其他操作时，改用 Stack 排版，给每个控件单独加 Label。'],
  },
  {
    slug: 'switch', name: 'Switch', title: '开关', group: '表单',
    description: '开启或关闭某项设置，切换后立即生效。',
    props: [
      prop('size', '"sm" | "default" | "lg"', 'sm、default、lg 分别高 20、24、28px。', 'default'),
      prop('checked', 'boolean', '是否开启（受控）。'),
      prop('defaultChecked', 'boolean', '初始是否开启。', 'false'),
      prop('onCheckedChange', '(checked: boolean) => void', '开关状态变化时调用。'),
      ...toggleField,
      ...validation,
      prop('Label.children', 'ReactNode', '用 Label 包住开关和文字，点击文字也能切换。'),
    ],
    keyboard: [['Space', '切换开关。']],
    tips: ['标签用“消息提醒”等设置名称，切换时保持不变。提交后才生效的选项可用 Checkbox。'],
  },
  {
    slug: 'radio-group', name: 'RadioGroup', title: '单选组', group: '表单',
    description: '一组里只能选一项。改选时，原来的选择会自动取消。',
    props: [
      prop('value', 'string | null', '当前选项的值（受控）。传 null 清空选择。'),
      prop('defaultValue', 'string', '初始选项的值（非受控）。'),
      prop('onValueChange', '(value: string) => void', '选择其他项时调用，参数为新选项的值。'),
      prop('orientation', orientation, '选项排列和方向键导航的方向。省略时竖排，四个方向键均可用。'),
      direction,
      loop,
      prop('aria-label', 'string', '没有可见标题时，用此属性为单选组命名。'),
      fieldName,
      form,
      fieldRequired,
      disabled,
      required('RadioGroupItem.value', 'string', '组内唯一的选项值。'),
      prop('RadioGroupItem.id', 'string', '选项的 id，需与 Label 的 htmlFor 一致。'),
      prop('RadioGroupItem.disabled', 'boolean', '禁用单个选项。', 'false'),
    ],
    keyboard: [
      ['Tab', '焦点移到已选项。没有选中项时，移到第一个可用项。'],
      ['方向键', '沿排列方向选中相邻的可用项。'],
      ['Space', '选中当前聚焦的选项。'],
    ],
    tips: ['用 aria-label 或 aria-labelledby 给整组命名。每个 RadioGroupItem 使用独立的 Label。'],
  },
  {
    slug: 'select', name: 'Select', title: '选择器', group: '表单',
    description: '从下拉列表里选择一项。选项多时，可以把它们分组，也可以直接打字查找。',
    props: [
      ...selection,
      ...disclosure,
      fieldName,
      form,
      fieldRequired,
      disabled,
      direction,
      prop('autoComplete', 'string', '浏览器自动填充的内容类型。'),
      prop('SelectTrigger.size', fieldSizes, 'sm、default、lg 分别高 32、40、48px。', 'default'),
      fieldVariant('SelectTrigger.variant'),
      prop('SelectTrigger.id', 'string', '触发器的 id，需与 Label 的 htmlFor 一致。'),
      prop('SelectTrigger.aria-invalid', ariaInvalid, '设为 true 时，触发器显示错误状态。'),
      prop('SelectValue.placeholder', 'ReactNode', '未选择时显示的提示。'),
      prop('SelectValue.children', 'ReactNode', '自定义选中后的显示内容，默认使用选项文字。'),
      required('SelectItem.value', 'string', '组内唯一的非空字符串。'),
      prop('SelectItem.disabled', 'boolean', '禁用单个选项。', 'false'),
      prop('SelectItem.textValue', 'string', '按键查找时匹配的文本，默认为选项文字。'),
      prop('SelectContent.position', '"popper" | "item-aligned"', 'popper 以触发器为基准定位，item-aligned 将选中项与触发器对齐。', 'popper'),
      ...floating('SelectContent', 'bottom', 'start'),
      portal('SelectContent'),
      closeFocus('SelectContent'),
      escapeKey('SelectContent'),
    ],
    keyboard: [
      ['Enter / Space', '打开列表。列表展开后，确认当前选项。'],
      ['↑ / ↓', '打开列表，或移到相邻的可用项。'],
      ['Home / End', '在列表内跳到首项或末项。'],
      ['Esc', '关闭列表，焦点回到触发器。'],
    ],
    tips: [
      '把 SelectValue 放在 SelectTrigger 里。给 SelectTrigger 设置 id，再把这个 id 传给 Label 的 htmlFor。',
      '受控模式下传 value="" 可清空选择。SelectItem 的值不能是空字符串。',
      '把 position 设为 popper 后，才能用 side、align、偏移量和边界间距调整列表位置。选项多时，可用 SelectGroup 和 SelectLabel 分组。',
    ],
  },
  {
    slug: 'slider', name: 'Slider', title: '滑块', group: '表单',
    description: '拖动一个滑块调整数值，或用两个滑块选定范围。',
    props: [
      prop('value', 'number[]', '当前值（受控）。每个数值对应一个滑块，单个滑块也传数组。'),
      prop('defaultValue', 'number[]', '初始值。数组长度决定滑块数量。', '[min]'),
      prop('min', 'number', '最小值。', '0'),
      prop('max', 'number', '最大值。', '100'),
      prop('step', 'number', '每次调节的步长。', '1'),
      prop('minStepsBetweenThumbs', 'number', '相邻滑块之间的最少步数。', '0'),
      prop('preserveThumbOrder', 'boolean', '禁止拖动滑块越过相邻滑块。', 'false'),
      prop('orientation', orientation, '轨道方向。', 'horizontal'),
      prop('inverted', 'boolean', '反转轨道上的数值方向。', 'false'),
      direction,
      prop('aria-label', 'string', '滑块的无障碍名称。多个滑块共用名称时，自动在末尾加上序号。'),
      prop('aria-valuetext', 'string', '向读屏软件说明当前值和单位，例如 75%。'),
      prop('thumbLabels', 'string[]', '按顺序为各滑块指定无障碍名称。'),
      prop('onValueChange', '(value: number[]) => void', '数值改变时调用。'),
      prop('onValueCommit', '(value: number[]) => void', '拖动结束且数值有变化时调用。用键盘调整时，每次变化都会调用。'),
      prop('name', 'string', '表单字段名。区间值会在字段名后追加 []。'),
      form,
      disabled,
    ],
    keyboard: [
      ['方向键', '按 step 增减当前值。'],
      ['PageUp / PageDown', '增减十个步长。'],
      ['Home / End', '首个滑块移到最小值，或末个滑块移到最大值。'],
    ],
    tips: ['用 onValueChange 实时预览，用 onValueCommit 保存调整后的数值。'],
  },
  {
    slug: 'calendar', name: 'Calendar', title: '日历', group: '表单',
    description: '按月查看日历，可以选一天、几天或一段连续的日期。',
    props: [
      prop('mode', '"single" | "multiple" | "range"', '日期选择模式。省略时只能浏览。'),
      prop('selected', 'Date | Date[] | DateRange | undefined', '单选传 Date，多选传 Date[]，范围传 DateRange。required 为 true 时必传。'),
      prop('onSelect', 'OnSelectHandler<T>', '选择日期时调用，参数依次为选择结果、所点日期、日期状态和事件。清空后结果可能是 undefined。'),
      prop('required', 'boolean', '选中后不能清空。需同时设置 mode。', 'false'),
      prop('disabled', 'Matcher | Matcher[]', '禁用匹配的日期，如 { dayOfWeek: [0, 6] } 禁用周末。'),
      prop('min', 'number', '多选时的最少日期数，或起止日期之间的最少天数。'),
      prop('max', 'number', '多选时的最多日期数，或起止日期之间的最多天数。'),
      prop('excludeDisabled', 'boolean', '所选范围包含禁用日期时，以刚点击的日期为新起点。', 'false'),
      prop('month', 'Date', '当前显示的月份（受控），配合 onMonthChange 使用。'),
      prop('defaultMonth', 'Date', '初始月份（非受控）。', '当月'),
      prop('onMonthChange', '(month: Date) => void', '切换月份时调用，参数为新的月份。'),
      prop('numberOfMonths', 'number', '同时显示的月份数。', '1'),
      prop('startMonth', 'Date', '可浏览的最早月份。'),
      prop('endMonth', 'Date', '可浏览的最晚月份。'),
      prop('captionLayout', '"label" | "dropdown" | "dropdown-months" | "dropdown-years"', '年月标题的显示方式。可用下拉框选择年份、月份或两者。', 'label'),
      prop('modifiers', 'Record<string, Matcher | Matcher[]>', '传入 { marked: dates } 给指定日期加圆点，不影响日期选择。'),
      prop('modifiersClassNames', 'Record<string, string>', '为各日期状态指定类名。要保留日程圆点，请将 marked 设为 "zx-marked"。', '{ marked: "zx-marked" }'),
      prop('locale', 'Partial<DayPickerLocale>', '月份和星期的本地化设置。', 'zhCN'),
      prop('weekStartsOn', '0 | 1 | 2 | 3 | 4 | 5 | 6', '每周首日。0 表示周日，1 表示周一。', '跟随 locale'),
      prop('animate', 'boolean', '切换月份时播放动画。', 'true'),
      prop('showOutsideDays', 'boolean', '在月初和月末显示相邻月份的日期。', 'true'),
      prop('fixedWeeks', 'boolean', '每月固定显示六周，切换月份时高度不变。', 'false'),
      prop('autoFocus', 'boolean', '日历打开时，优先聚焦已选日期，其次是今天。', 'false'),
      prop('components', 'Partial<CustomComponents>', '替换 DayPicker 的局部组件，如 Chevron。'),
    ],
    keyboard: [
      ['← / →', '移动一天。'],
      ['↑ / ↓', '移动一周。'],
      ['PageUp / PageDown', '切换到上月或下月。'],
      ['Enter / Space', '选择聚焦的日期。'],
    ],
    tips: [
      '日历会记住选中的日期。如果传入了 onSelect，请在回调中更新 selected。要切换显示的月份，修改 month 即可。',
      'range 模式用 from 和 to 表示起止日期。设置 min={1} 可要求结束日期晚于开始日期。',
    ],
  },
  datePicker,
  filterGroup,
  {
    slug: 'card', name: 'Card', title: '卡片', group: '展示',
    description: '把标题、正文和相关操作放在一起。比如在相册卡片里修改名称和共享权限。',
    props: [
      prop('variant', '"default" | "glass" | "liquid" | "flat"', '默认带阴影。glass 为毛玻璃，liquid 为液态玻璃，flat 去掉阴影。', 'default'),
      ...materialProps,
      prop('children', 'ReactNode', '组合 CardHeader、CardContent 和 CardFooter。'),
      prop('CardHeader.children', 'ReactNode', '可包含 CardTitle、CardDescription 和右侧的 CardAction。'),
      prop('CardTitle.children', 'ReactNode', '卡片标题。默认渲染为 div，需要标题层级时可在其中使用 <Text as="h2">。'),
      prop('CardDescription.children', 'ReactNode', '标题下方的简短说明。'),
      prop('CardAction.children', 'ReactNode', '标题右侧的按钮或菜单。'),
      prop('CardContent.children', 'ReactNode', '正文、表单或列表。'),
      prop('CardFooter.children', 'ReactNode', '卡片底部的操作区。'),
    ],
    tips: [
      'Card 本身没有内边距。想让图片铺满卡片，可以把图片直接放进 Card。正文放进 CardContent，四周就有了留白。',
      '要在照片上放表单，可以从 blur={18} 和 tint={46} 开始调整。只给外层卡片加模糊，里面的按钮、输入框和开关会跟着卡片调整明暗。',
      '液态玻璃上的文字会随背景变亮或变暗。照片明暗反差太大时，可以调高 tint。系统开启「降低透明度」后，卡片会改用实色背景。',
    ],
  },
  {
    slug: 'badge', name: 'Badge', title: '徽标', group: '展示',
    description: '用简短的文字或数字标注状态、类别和数量。',
    props: [
      prop('variant', '"default" | "secondary" | "outline" | "success" | "warning" | "destructive" | null', '依次为默认、次要、描边、成功、警告和危险样式。', 'default'),
      prop('children', 'ReactNode', '状态文字和可选图标。'),
      asChild,
    ],
    tips: ['用“已完成”“待确认”等文字说明状态，避免只靠颜色区分。需要跳转时，用 asChild 包住一个链接。'],
  },
  {
    slug: 'avatar', name: 'Avatar', title: '头像', group: '展示',
    description: '头像还在加载或图片打不开时，可以用图标代替。',
    props: [
      prop('size', '"sm" | "default" | "lg"', '直径依次为 28、36、48px。', 'default'),
      prop('AvatarImage.src', 'string', '图片地址。'),
      prop('AvatarImage.alt', 'string', '图片的替代文本。旁边已有姓名时可传空字符串。'),
      prop('AvatarImage.onLoadingStatusChange', '(status: ImageLoadingStatus) => void', '图片加载状态变化时调用。状态有 idle、loading、loaded、error。'),
      prop('AvatarFallback.children', 'ReactNode', '图片加载中或加载失败时显示的内容。'),
      prop('AvatarFallback.delayMs', 'number', '显示占位内容前等待的毫秒数。省略时立即显示。'),
      prop('AvatarGroup.children', 'ReactNode', '多个 Avatar 按顺序排列，相邻头像部分重叠。'),
    ],
    tips: ['使用示例时，把 images 里的地址换成自己的头像地址。没有照片时，可以在 AvatarFallback 里放一个用户图标。'],
  },
  distribution,
  tree,
  {
    slug: 'table', name: 'Table', title: '表格', group: '展示',
    description: '把同类数据放在一列，方便逐行比较。表格放不下时，可以左右滚动。',
    props: [
      prop('children', 'ReactNode', '按需组合 TableCaption、TableHeader、TableBody 和 TableFooter。'),
      prop('aria-label', 'string', '没有可见标题时，用此属性为表格命名。'),
      prop('TableCaption.children', 'ReactNode', '表格标题，默认显示在表格下方。'),
      prop('TableHeader.children', 'ReactNode', '表头行，使用 TableRow 和 TableHead。'),
      prop('TableBody.children', 'ReactNode', '数据行，使用 TableRow 和 TableCell。'),
      prop('TableFooter.children', 'ReactNode', '总计、平均值等汇总行。'),
      prop('TableRow.data-state', '"selected"', '标记选中行。选中状态需自行维护。'),
      prop('TableRow.aria-selected', 'boolean | "true" | "false"', '向屏幕阅读器说明当前行是否选中。'),
      prop('TableHead.scope', 'string', '表头作用范围，可选 col、row、colgroup 或 rowgroup。'),
      prop('TableHead.aria-sort', '"none" | "ascending" | "descending" | "other"', '标记当前列的排序方向。需自行对数据排序。', 'none'),
      prop('TableCell.rowSpan', 'number', '单元格跨越的行数。', '1'),
      prop('TableCell.colSpan', 'number', '单元格跨越的列数。', '1'),
    ],
    tips: ['表格里还没有数据时，可以用一个 TableCell 显示提示。把 colSpan 设为列数，提示就能占满一行。'],
  },
  {
    slug: 'progress', name: 'Progress', title: '进度条', group: '展示',
    description: '下载文件时，进度条会显示已经下载了多少。还不知道文件大小时，可以先显示循环动画。',
    props: [
      prop('value', 'number | null', '当前进度，超出范围时取 0 或 max。传 null 表示进度未知。', 'null'),
      prop('max', 'number', '进度上限。小于或等于 0 时使用 100。', '100'),
      prop('getValueLabel', '(value: number, max: number) => string', '为屏幕阅读器提供当前进度的文字说明。', '取整百分比'),
      prop('aria-label', 'string', '任务名称，如“上传文件”。'),
    ],
    tips: ['耗时较长时，可在进度条旁显示已完成的数量或当前步骤。'],
  },
  menu,
  bottomNav,
  anchor,
  backTop,
  {
    slug: 'toolbar', name: 'Toolbar', title: '工具栏', group: '导航',
    description: '把常用按钮排成一行或一列。按 Tab 进入工具栏，再用方向键切换按钮。',
    props: [
      prop('variant', '"default" | "glass" | "liquid" | "plain"', '默认带底色和阴影。glass 为毛玻璃，liquid 为液态玻璃，plain 去掉底色和阴影。', 'default'),
      ...materialProps,
      prop('orientation', orientation, '排列和键盘导航方向。', 'horizontal'),
      direction,
      loop,
      prop('aria-label', 'string', '工具栏名称，如“图片编辑”。'),
      prop('ToolbarButton.size', buttonSizes, '与 Button 的 size 相同。文字按钮可用 sm。', 'icon-sm'),
      prop('ToolbarButton.variant', buttonVariants, '与 Button 的 variant 相同。', 'ghost'),
      prop('ToolbarButton.disabled', 'boolean', '禁用此按钮，方向键会跳过它。', 'false'),
      prop('ToolbarButton.aria-label', 'string', '纯图标按钮的操作名称，如“裁剪”。'),
      prop('ToolbarButton.type', '"button" | "submit" | "reset"', '原生按钮行为。', 'button'),
      prop('ToolbarButton.onClick', 'MouseEventHandler<HTMLButtonElement>', '点击按钮或按键激活时调用。'),
    ],
    keyboard: [
      ['Tab', '进入或离开工具栏。'],
      ['方向键', '沿工具栏移动，跳过禁用按钮。'],
      ['Home / End', '跳到首个或末个可用按钮。'],
      ['Enter / Space', '执行当前按钮的操作。'],
    ],
    tips: ['液态玻璃上的图标会随背景明暗调整颜色，选中的按钮会带一层浅底色。开启“降低透明度”后使用实色背景。', '图标按钮要有 aria-label。可用 title 或 Tooltip 补充悬停提示。'],
  },
  breadcrumb,
  steps,
  pagination,
  {
    slug: 'tabs', name: 'Tabs', title: '选项卡', group: '导航',
    description: '点击标签就能切换内容。也可以按住当前标签，把底板拖到另一项再松手。',
    props: [
      ...selection,
      prop('activationMode', '"automatic" | "manual"', 'automatic 聚焦即切换，manual 需按回车或空格确认。', 'automatic'),
      prop('orientation', orientation, '选项卡排列和方向键导航的方向。', 'horizontal'),
      direction,
      prop('animateContent', 'boolean', '切换时淡入新面板。复用编辑器、表格或预览窗口时设为 false，只移动选中标记。', 'true'),
      prop('TabsList.aria-label', 'string', '为整组选项卡命名。'),
      prop('TabsList.loop', 'boolean', '允许焦点在首尾项之间循环。', 'true'),
      prop('TabsList.draggable', 'boolean', '按住当前标签时放大底板。横排时左右拖动，竖排时上下拖动，松手后切换。设为 false 可关闭放大和拖动。', 'true'),
      prop('TabsList.floating', 'boolean', '增加悬浮底板，适合放在照片上。', 'false'),
      prop('TabsList.grow', 'boolean', '横排时等分整行宽度。标签过多可横向滚动。', 'false'),
      prop('TabsList.size', '"default" | "sm"', '选项卡尺寸。工具栏中可用 sm。', 'default'),
      prop('TabsList.variant', '"default" | "line"', '默认显示为分段按钮。line 用下划线标记选中项，竖排时改用侧边线。', 'default'),
      prop('TabsTrigger.children', 'ReactNode', '标签文字，可搭配图标。只用图标时，请提供 aria-label。'),
      required('TabsTrigger.value', 'string', '选项卡在组内的唯一值。'),
      prop('TabsTrigger.disabled', 'boolean', '禁用单个选项卡。', 'false'),
      required('TabsContent.value', 'string', '与相应 TabsTrigger 的 value 一致。'),
      prop('TabsContent.forceMount', 'true', '始终挂载面板。开启后需自行隐藏未选中的面板。'),
    ],
    keyboard: [
      ['Tab', '聚焦当前选项卡，再按一次进入面板。'],
      ['方向键', '沿选项卡的排列方向移动焦点。'],
      ['Home / End', '聚焦第一个或最后一个可用的选项卡。'],
      ['Enter / Space', '手动模式下切换到当前聚焦的选项卡。'],
      ['Esc', '拖动时取消切换。'],
    ],
    tips: [
      '用 defaultValue 或 value 指定初始选项卡。省略时不会自动选中第一项。',
      '如果几个选项卡共用一个编辑区，可以只更新 TabsContent 的 value，保持 key 不变。这样切换选项卡时，已经填写的内容还在。',
    ],
  },
  {
    slug: 'accordion', name: 'Accordion', title: '折叠面板', group: '导航',
    description: '点击标题展开或收起一段内容。',
    props: [
      required('type', '"single" | "multiple"', 'single 一次只能展开一项，multiple 允许同时展开多项。'),
      prop('value', 'string | string[]', '当前展开项（受控）。single 传字符串，multiple 传字符串数组。'),
      prop('defaultValue', 'string | string[]', '初始展开项（非受控）。', '单项 ""，多项 []'),
      prop('onValueChange', '((value: string) => void) | ((value: string[]) => void)', '展开项变化时调用，参数类型与 value 相同。'),
      prop('collapsible', 'boolean', 'single 模式下，允许再次点击已展开的标题收起内容。', 'false'),
      prop('orientation', orientation, '在标题之间移动焦点时使用的方向键。', 'vertical'),
      direction,
      disabled,
      required('AccordionItem.value', 'string', '组内唯一的非空标识。'),
      prop('AccordionItem.disabled', 'boolean', '禁止展开或收起这一项。', 'false'),
      prop('AccordionTrigger.children', 'ReactNode', '标题内容，右侧自带箭头。'),
      prop('AccordionContent.forceMount', 'true', '始终挂载内容。开启后需自行隐藏已收起的内容。'),
    ],
    keyboard: [
      ['Enter / Space', '展开或收起当前项。single 模式下需启用 collapsible 才能收起。'],
      ['方向键', '在可用标题间移动焦点。'],
      ['Home / End', '聚焦首个或末个可用标题。'],
    ],
    tips: ['在每个 AccordionItem 中，用 AccordionTrigger 放标题，AccordionContent 放正文。'],
  },
  {
    slug: 'dropdown-menu', name: 'DropdownMenu', title: '下拉菜单', group: '导航',
    description: '点击按钮查看可用的操作。菜单里还可以放单选项、复选项和子菜单。',
    props: [
      ...disclosure,
      modal,
      direction,
      trigger('DropdownMenu'),
      prop('DropdownMenuTrigger.disabled', 'boolean', '禁用菜单触发按钮。', 'false'),
      ...floating('DropdownMenuContent'),
      prop('DropdownMenuContent.loop', 'boolean', '允许焦点在首尾项之间循环。', 'false'),
      portal('DropdownMenuContent'),
      closeFocus('DropdownMenuContent'),
      escapeKey('DropdownMenuContent'),
      prop('DropdownMenuItem.disabled', 'boolean', '禁用当前菜单项。', 'false'),
      prop('DropdownMenuItem.textValue', 'string', '按键查找时匹配的文本，默认为菜单项文字。'),
      prop('DropdownMenuItem.onSelect', '(event: Event) => void', '用鼠标或键盘选中菜单项时调用。'),
      prop('DropdownMenuItem.variant', '"default" | "destructive"', '删除等危险操作可用 destructive。', 'default'),
      prop('DropdownMenuItem.inset', 'boolean', '为选中标记预留空间。', 'false'),
      prop('DropdownMenuLabel.inset', 'boolean', '将分组标题与带选中标记的菜单项对齐。', 'false'),
      prop('DropdownMenuCheckboxItem.checked', 'boolean | "indeterminate"', '当前勾选状态。indeterminate 表示部分选中。', 'false'),
      prop('DropdownMenuCheckboxItem.onCheckedChange', '(checked: boolean) => void', '勾选状态改变时调用。部分选中时，第一次点击会传入 true。'),
      prop('DropdownMenuRadioGroup.value', 'string', '当前单选项的值。'),
      prop('DropdownMenuRadioGroup.onValueChange', '(value: string) => void', '选择其他项时调用，参数为新选项的值。'),
      required('DropdownMenuRadioItem.value', 'string', '组内唯一的选项值。'),
      prop('DropdownMenuSub.open', 'boolean', '子菜单是否打开（受控）。'),
      prop('DropdownMenuSub.defaultOpen', 'boolean', '子菜单初始是否打开（非受控）。', 'false'),
      prop('DropdownMenuSub.onOpenChange', '(open: boolean) => void', '子菜单请求打开或关闭时调用。'),
      prop('DropdownMenuSubTrigger.inset', 'boolean', '为选中标记预留空间。', 'false'),
      prop('DropdownMenuSubContent.sideOffset', 'number', '子菜单与上一级的间距，单位为像素。', '8'),
      prop('DropdownMenuShortcut.children', 'ReactNode', '显示快捷键文字。按键事件需自行监听。'),
    ],
    keyboard: [
      ['Enter / Space', '打开菜单或执行当前操作。'],
      ['↑ / ↓', '在可用菜单项之间移动。'],
      ['→ / ←', '从左向右阅读时，按 → 进入子菜单，按 ← 返回上一级。'],
      ['Esc', '关闭菜单并聚焦触发按钮。'],
    ],
    tips: [
      'onSelect 同时响应鼠标和键盘操作。若要让菜单保持打开，可在回调中调用 event.preventDefault()。',
      '把 DropdownMenuSubTrigger 和 DropdownMenuSubContent 放在同一个 DropdownMenuSub 中。子菜单尽量只设一级。',
    ],
  },
  {
    slug: 'dialog', name: 'Dialog', title: '对话框', group: '反馈',
    description: '修改文件名或确认删除时，可以打开对话框。关掉后，就能回到原来的页面。',
    props: [
      ...disclosure,
      modal,
      trigger('Dialog'),
      ...closeControl('DialogContent'),
      prop('DialogTitle.children', 'ReactNode', '对话框标题。'),
      prop('DialogDescription.children', 'ReactNode', '说明操作后果或填写要求。'),
      closeButton('Dialog'),
    ],
    keyboard: dialogKeys,
    tips: [
      '在 DialogHeader 中放入 DialogTitle。省略 DialogDescription 时，给 DialogContent 传 aria-describedby={undefined}。',
      '用 DialogClose 包住「取消」按钮。保存需要等待服务器响应时，用 open 控制对话框，等保存成功后再关闭。',
    ],
  },
  {
    slug: 'sheet', name: 'Sheet', title: '抽屉', group: '反馈',
    description: '抽屉从页面边缘滑出，可以放导航菜单、筛选条件或设置。',
    props: [
      ...disclosure,
      modal,
      trigger('Sheet'),
      prop('SheetContent.side', side, '抽屉所在的页面边缘。', 'right'),
      ...closeControl('SheetContent'),
      prop('SheetTitle.children', 'ReactNode', '抽屉标题。'),
      prop('SheetDescription.children', 'ReactNode', '可选的操作说明。'),
      closeButton('Sheet'),
    ],
    keyboard: dialogKeys,
    tips: [
      '把 SheetTitle 放在 SheetHeader 中，把主要操作放在 SheetFooter 里。用 SheetClose 包住返回按钮，点击它就能关闭抽屉。',
      '省略 SheetDescription 时，给 SheetContent 传 aria-describedby={undefined}。',
    ],
  },
  {
    slug: 'popover', name: 'Popover', title: '浮层', group: '反馈',
    description: '在按钮旁打开面板，查看详情或调整设置。',
    props: [
      ...disclosure,
      prop('modal', 'boolean', '打开后禁止操作面板外的内容。', 'false'),
      trigger('Popover'),
      prop('PopoverAnchor.asChild', 'boolean', '以子元素为定位基准。省略 PopoverAnchor 时以触发按钮为准。', 'false'),
      ...floating('PopoverContent'),
      portal('PopoverContent'),
      prop('PopoverContent.aria-labelledby', 'string', '用 PopoverTitle 的 id 为浮层命名。'),
      ...panelEvents('PopoverContent'),
      closeButton('Popover'),
    ],
    keyboard: [
      ['Enter / Space', '焦点在触发按钮上时，打开或关闭面板。'],
      ['Esc', '关闭面板，焦点回到触发按钮。'],
    ],
    tips: [
      '输入框和按钮并排时，可以用 PopoverAnchor 把它们包在一起。这样浮层会对齐整行。',
      '用 PopoverClose 包住“完成”按钮。只需显示简短提示时，可用 Tooltip。',
    ],
  },
  {
    slug: 'tooltip', name: 'Tooltip', title: '文字提示', group: '反馈',
    description: '把鼠标移到按钮上，或按 Tab 将焦点移到按钮上，就能看到提示。',
    props: [
      ...disclosure,
      prop('delayDuration', 'number', '从悬停到显示提示的时间，单位为毫秒。', '跟随 Provider'),
      prop('disableHoverableContent', 'boolean', '指针离开触发器后立即隐藏提示。', '跟随 Provider'),
      trigger('Tooltip'),
      prop('TooltipContent.children', 'ReactNode', '提示文字。请勿放入链接或按钮。'),
      prop('TooltipContent.aria-label', 'string', '供屏幕阅读器朗读的提示文字。'),
      ...floating('TooltipContent', 'top', 'center', '8'),
      escapeKey('TooltipContent'),
      required('TooltipProvider.children', 'ReactNode', '共用同一组设置的提示。'),
      prop('TooltipProvider.delayDuration', 'number', '同组提示共用的悬停延迟，单位为毫秒。', '300'),
      prop('TooltipProvider.skipDelayDuration', 'number', '提示关闭后，在这段时间内移到同组的其他触发器上，可立即显示提示。单位为毫秒。', '300'),
      prop('TooltipProvider.disableHoverableContent', 'boolean', '统一设置指针离开触发器后是否立即隐藏提示。', 'false'),
    ],
    keyboard: [
      ['Tab', '聚焦触发器时显示，移开焦点时隐藏。'],
      ['Esc', '隐藏提示，焦点保留在触发器上。'],
    ],
    tips: [
      '单个提示自带 TooltipProvider。工具栏中的多个提示可共用一个 TooltipProvider。',
      '纯图标按钮仍需 aria-label。关键操作和错误信息应直接显示，方便触屏用户查看。',
    ],
  },
  popconfirm,
  alert,
  empty,
  skeleton,
  spinner,
  {
    slug: 'toast', name: 'Toaster', title: '消息通知', group: '反馈',
    description: '保存成功或上传失败时，通知会短暂出现，随后自动消失。',
    props: [
      prop('position', '"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"', '通知出现的位置。', 'bottom-right'),
      prop('duration', 'number', '通知停留的毫秒数。', '4000'),
      prop('visibleToasts', 'number', '同时显示的通知数量上限。', '3'),
      prop('closeButton', 'boolean', '显示关闭按钮。', 'false'),
      prop('expand', 'boolean', '同时显示多条通知时，始终展开列表。', 'false'),
      prop('gap', 'number', '展开后通知之间的间距，单位为像素。', '14'),
      prop('theme', '"light" | "dark" | "system"', '使用浅色或深色外观，或跟随系统。', 'light'),
      prop('hotkey', 'string[]', '聚焦通知区的快捷键。传空数组可停用。', '["altKey", "KeyT"]'),
      prop('containerAriaLabel', 'string', '通知区的无障碍名称。', '通知'),
      prop('toastOptions', 'ToasterProps["toastOptions"]', '所有通知共用的选项。关闭按钮的 closeButtonAriaLabel 默认为“关闭”。'),
      prop('icons', 'ToasterProps["icons"]', '按通知类型替换默认 Lucide 图标。'),
      prop('toast', '(message: ReactNode | (() => ReactNode), options?: ExternalToast) => string | number', '显示通知并返回 id。支持 toast.success、toast.error、toast.info、toast.warning 和 toast.loading。'),
      prop('toast.dismiss', '(id?: string | number) => string | number', '关闭指定通知，省略 id 时关闭全部。'),
      prop('toast.promise', '<T>(task: Promise<T> | (() => Promise<T>), options?: PromiseData<T>) => { unwrap(): Promise<T> }', '按任务状态更新同一条通知。用 loading、success 和 error 设置各阶段的消息，调用 unwrap() 获取任务结果。'),
      prop('ExternalToast.id', 'string | number', '传入已有通知的 id 可更新该通知。'),
      prop('ExternalToast.description', 'ReactNode | (() => ReactNode)', '标题下方的补充说明。'),
      prop('ExternalToast.duration', 'number', '单条通知的停留时间，单位为毫秒。设为 Infinity 时不会自动关闭。', '跟随 Toaster'),
      prop('ExternalToast.action', 'Action | ReactNode', '通知中的操作按钮。传入对象时需包含 label 和 onClick。'),
      prop('ExternalToast.onDismiss', '(toast: ToastT) => void', '用户手动关闭时调用。'),
      prop('ExternalToast.onAutoClose', '(toast: ToastT) => void', '通知自动关闭时调用。'),
    ],
    keyboard: [
      ['Alt + T', '展开并聚焦通知区。'],
      ['Esc', '焦点位于通知区时收起列表。'],
    ],
    tips: [
      '在应用根组件中放一个 Toaster 就够了。如果页面里已经有了，复制示例时可以省略它。',
      'toast 的第二个参数可设置单条通知的选项，如 toast.success("已保存", { id: "save" })。',
    ],
  },
]
