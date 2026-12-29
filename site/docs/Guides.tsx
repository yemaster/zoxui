import { lazy, Suspense, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, Download } from 'lucide-react'
import {
  Button, Card, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
  Stack, Switch, Tabs, TabsContent, TabsList, TabsTrigger, Text,
} from 'zoxui'
import { siteUrl } from '../app/router'
import { version } from '../../package.json'
import { accents, Swatches, type ThemeProps } from '../app/theme'
import { Code, CopyButton } from './Code'
import { byComponent } from './imports'
import Settings from './Starter'
import { Materials } from './Materials'
import starterSource from './Starter.tsx?raw'

const starter = byComponent(starterSource)

const MotionDemo = lazy(() => import('../catalog/demos/motion'))
const prompt = `用 $zoxui 做一个简洁漂亮的中文个人账本。可以看本月开支，按分类筛选、搜索、记一笔、删除并撤销，刷新后保留。放几笔演示数据，手机和桌面都好用。`

export function Introduction() {
  return (
    <>
      <section id="overview">
        <h1>Zox UI</h1>
        <p>基于 shadcn/ui 的 React 19 组件库。可以按需引入单个组件，也可以直接使用整页模板。</p>
        <Stack direction="row" wrap align="center">
          <Button asChild><a href={siteUrl('/docs/installation')}>安装</a></Button>
          <Button variant="link" asChild><a href={siteUrl('/agent')}>接入 Codex<ArrowRight /></a></Button>
        </Stack>
      </section>
      <section id="start">
        <h2>设置组</h2>
        <div className="starter-preview"><Settings /></div>
        <Code filename="App.tsx">{starter.trim()}</Code>
      </section>
      <section id="compose">
        <h2>相关文档</h2>
        <ul>
          <li>在<a href={siteUrl('/layouts')}>页面布局</a>中预览和下载产品首页、照片图库、登录注册、管理后台、邮件工作区和文档页模板。</li>
          <li>在<a href={siteUrl('/components')}>组件目录</a>中按分类筛选。例如<a href={siteUrl('/components/menu')}>导航菜单</a>演示了横排、侧栏和底部的用法。</li>
          <li><a href={siteUrl('/design')}>设计规范</a>介绍了排版、图标、配色、透明度和动效。</li>
        </ul>
      </section>
    </>
  )
}

export function Installation() {
  const [lite, setLite] = useState(false)
  const filename = 'zoxui-' + version + (lite ? '-lite.tgz' : '.tgz')
  const [mode, setMode] = useState<'url' | 'file'>('url')
  return (
    <>
      <h1>安装</h1>
      <section id="install">
        <h2>添加依赖</h2>
        <p>Zox UI 需要 React 19。完整包和轻量包都包含组件、模板、类型声明和 Agent 工具。</p>
        <Stack direction="row" align="center" gap={3} wrap>
          <Label><Switch size="sm" checked={lite} onCheckedChange={setLite} />轻量包</Label>
          <Text size="sm" tone="muted">{lite ? '不含示例图片' : '包含示例图片'}</Text>
        </Stack>
        <Tabs value={mode} onValueChange={value => setMode(value as typeof mode)}>
          <Stack direction="row" align="center" wrap>
            <TabsList aria-label="安装方式">
              <TabsTrigger value="url">通过网址</TabsTrigger>
              <TabsTrigger value="file">本地文件</TabsTrigger>
            </TabsList>
            <Button size="sm" variant="link" asChild><a href={siteUrl('/' + filename)} download><Download />{filename}</a></Button>
          </Stack>
          <TabsContent value={mode}>
            <Stack>
              <Text size="sm" tone="muted">{mode === 'file'
                ? '将安装包下载到项目根目录，与依赖锁文件一起保存。'
                : '如果团队成员或构建服务器无法访问本站，请选「本地文件」。'}</Text>
              <Code lang="text">{'npm install ' + (mode === 'file' ? './' + filename : location.origin + siteUrl('/' + filename)) + ' lucide-react'}</Code>
            </Stack>
          </TabsContent>
        </Tabs>
      </section>
      <section id="styles">
        <h2>按需引入</h2>
        <p>新项目建议按需引入。打包器会加载所用组件的样式，共用样式只加载一次。无需再引入 zoxui/styles.css。</p>
        <Code filename="App.tsx">{`import { Button } from 'zoxui/ui/button'
import { Label } from 'zoxui/ui/label'
import { SearchInput } from 'zoxui/ui/search-input'
import { Stack } from 'zoxui/ui/stack'

export default function App() {
  return (
    <form action="/search">
      <Stack gap={2}>
        <Label htmlFor="articles">搜索文章</Label>
        <SearchInput id="articles" name="q" />
        <Button type="submit">查找</Button>
      </Stack>
    </form>
  )
}`}</Code>
        <p>服务端渲染时，Node.js 入口只加载 JavaScript。客户端也要从相同路径引入组件，打包器才会加载样式。</p>
        <p>组件页的「按需引入」开关同时控制示例代码和命令。下面的命令会生成一个带搜索、筛选和分页的列表。</p>
        <Code lang="text">npx --no-install zoxui add pagination List.tsx --example=composition --on-demand</Code>
        <p>AdminLayout 只提供后台布局。需要现成的图表和订单列表时，用 SalesDashboard。</p>
        <Code>{`import { AdminLayout } from 'zoxui/ui/admin'
import { SalesDashboard } from 'zoxui/blocks/admin'`}</Code>
        <p>如果只用系统字体，在首次渲染前给 <code>html</code> 加上 <code>data-font="system"</code>，浏览器就不会下载 Geist。</p>
      </section>
      <section id="example">
        <h2>统一入口</h2>
        <p>统一入口和按需引入选一种即可。已有项目可以继续从 zoxui 导入组件，在应用入口加载一次全部基础样式。打包器仍会按需保留组件代码。</p>
        <Code filename="main.tsx">{"import 'zoxui/styles.css'"}</Code>
        <p>使用<a href={siteUrl('/layouts')}>整页模板</a>时，另行引入对应样式，如销售后台的 admin.css。也可用 zoxui/blocks.css 加载全部模板样式。</p>
        <Code>{"import 'zoxui/blocks/admin.css'"}</Code>
        <Code filename="App.tsx">{`import { Button, Stack } from 'zoxui'

export default function App() {
  return (
    <Stack direction="row" align="center">
      <Button asChild>
        <a href="/settings">打开设置</a>
      </Button>
    </Stack>
  )
}`}</Code>
        <p>Zox UI 只重置组件内部的样式。如果页面四周有多余的留白，可以把 body 的外边距设为 0。</p>
        <Button asChild><a href={siteUrl('/layouts')}>选择页面布局<ArrowRight /></a></Button>
      </section>
    </>
  )
}

export function AgentGuide() {
  return (
    <>
      <h1>Agent 指南</h1>
      <section id="setup">
        <h2>接入 Codex</h2>
        <p><a href={siteUrl('/docs/installation')}>安装 Zox UI</a> 后，在项目根目录运行一次下面的命令。Skill 会安装到 .agents/skills/zoxui，不会覆盖已有目录。</p>
        <Code lang="text">npx --no-install zoxui skill</Code>
        <Button asChild variant="secondary" size="sm"><a href={siteUrl('/zoxui-skill.zip')} download><Download />下载 Skill</a></Button>
      </section>
      <section id="context">
        <h2>指令示例</h2>
        <p>在项目中新建 Codex 会话，输入 $zoxui，再写下需求。Codex 会查阅当前版本的 API、选择布局并检查代码。</p>
        <Stack className="prompt" width="full" align="start" gap={4}>
          <p>{prompt}</p><CopyButton value={prompt} label="复制指令" />
        </Stack>
      </section>
      <section id="trial">
        <h2>生成结果</h2>
        <p>独立的 Codex 子 Agent 根据这条指令生成了个人账本。测试从预装了 Zox UI 和 Skill 的空白 React 项目开始，到首次构建成功约 3 分 34 秒，不含安装和浏览器测试时间。</p>
        <a className="trial-link" href={siteUrl('/trials/ledger/index.html')} target="_blank" rel="noreferrer">
          <img src={new URL('../../trials/ledger/desktop.png', import.meta.url).href}
            loading="lazy" width="1280" height="940" alt="打开个人账本，查看月度支出与明细" />
        </a>
        <Stack direction="row" wrap>
          <Button asChild><a href={siteUrl('/trials/ledger/index.html')} target="_blank" rel="noreferrer">打开账本<ArrowUpRight /></a></Button>
          <Button asChild variant="secondary"><a href={siteUrl('/ledger.zip')} download><Download />下载示例项目</a></Button>
        </Stack>
        <p>账本共 370 行 TypeScript 和 TSX，含示例数据和交互逻辑，没有另写 CSS。账目只保存在当前浏览器中。</p>
        <h3>产品页</h3>
        <p>另一次测试中，Codex 用整页模板做了一个产品页，支持切换两种配色。App.tsx 共 17 行，编写代码、检查规范和构建共用时 27 秒。价格和规格仅供演示。</p>
        <Button asChild variant="secondary"><a href={siteUrl('/trials/north/index.html')} target="_blank" rel="noreferrer">
          打开产品页<ArrowUpRight />
        </a></Button>
      </section>
      <section id="tools">
        <h2>命令行工具</h2>
        <p>用 list 列出组件和布局，用 show 按名称查看属性和示例代码。加上 --json 可输出 JSON。</p>
        <Code lang="text">{`npx --no-install zoxui list --json
npx --no-install zoxui show admin grid button --code --on-demand`}</Code>
        <p>用 add 从模板创建文件，再用 check 检查控件、样式覆盖、图标和按钮名称。检查器使用项目中安装的 TypeScript，发现问题时会标出行号。</p>
        <Code lang="text">{`npx --no-install zoxui add auth Login.tsx --on-demand
npx --no-install zoxui check Login.tsx --json`}</Code>
      </section>
      <section id="reference">
        <h2>本地参考</h2>
        <p>可以下载使用约定、组件索引和设计规范，也可以让 Agent 直接读取 node_modules/zoxui。包内的 examples 目录还包含六个页面示例。</p>
        <Stack direction="row" wrap>
          {['AGENTS.md', 'llms.txt', 'DESIGN.md'].map(file => (
            <Button key={file} asChild variant="secondary" size="sm"><a href={siteUrl('/' + file)} download><Download />{file}</a></Button>
          ))}
        </Stack>
      </section>
      <section id="extend">
        <h2>扩展组件</h2>
        <p>多处用到同一组属性时，可以封装一个组件。下面的保存按钮默认提交表单，保留 Button 的属性和焦点行为。全局主题在 html 上设置。</p>
        <Code>{`import { Button, type ButtonProps } from 'zoxui'

export function SaveButton(props: ButtonProps) {
  return <Button type="submit" {...props}>保存</Button>
}`}</Code>
      </section>
    </>
  )
}

const controlSizes = { sm: ['紧凑', 32], default: ['常规', 40], lg: ['大号', 48] } as const

function ControlSizes() {
  const [size, setSize] = useState<keyof typeof controlSizes>('default')
  const [name, setName] = useState('春日相册')
  return (
    <Stack width="full" maxWidth="lg" gap={3}>
      <Stack direction="row" align="center" gap={2}>
        <Input size={size} aria-label="相册名称" value={name} onChange={event => setName(event.target.value)} />
        <Select value={size} onValueChange={next => setSize(next as typeof size)}>
          <SelectTrigger aria-label="控件尺寸" size={size}><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.entries(controlSizes).map(([value, [title]]) =>
              <SelectItem key={value} value={value}>{title}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button size={size} onClick={() => { setSize('default'); setName('春日相册') }}>还原</Button>
      </Stack>
      <Text size="sm" tone="muted" aria-live="polite">{size} · {controlSizes[size][1]} px</Text>
    </Stack>
  )
}

const typeScale = [
  ['2xl', '页面标题', '30 / 40', 'semibold'],
  ['xl', '章节标题', '22 / 32', 'medium'],
  ['lg', '示例标题', '18 / 26', 'medium'],
  ['md', '阅读正文', '16 / 24', 'regular'],
  ['sm', '表单与说明', '14 / 22', 'regular'],
  ['xs', '图注与时间', '12 / 18', 'regular'],
] as const

const colors = [
  ['背景', '--background'], ['表面', '--card'], ['正文', '--foreground'], ['辅助文字', '--muted-foreground'],
  ['主操作', '--primary'], ['选中文字', '--accent-foreground'], ['成功', '--success'], ['警告', '--warning'], ['危险', '--destructive'],
]
export function Design(props: ThemeProps) {
  const { theme } = props
  const shadow = theme.shadow === 'standard' ? '' : ` data-shadow="${theme.shadow}"`
  const liquid = !theme.liquid ? '' : theme.glassStrength === 'standard' ? ' data-liquid' : ` data-liquid="${theme.glassStrength}"`
  const motion = theme.motion === 'standard' ? '' : ` data-motion="${theme.motion}"`
  const config = `<html lang="zh-CN" data-accent="${theme.accent}"${theme.dark ? ' class="dark"' : ''}${shadow}${liquid}${motion}>`
  const styles = [
    shadow && "import 'zoxui/shadows.css'",
    theme.liquid && "import 'zoxui/liquid.css'",
  ].filter(Boolean).join('\n')
  return (
    <>
      <h1>设计规范</h1>
      <section id="workspace">
        <h2>桌面布局</h2>
        <p>在侧栏标出当前页面，把常用操作放在工具栏。手机上，工作区的侧栏会换成底部标签栏。</p>
        <Stack direction="row" align="center" wrap>
          <Button asChild variant="secondary"><a href={siteUrl('/layouts/drawer')}>侧栏工作区</a></Button>
          <Button asChild variant="link"><a href={siteUrl('/components/toolbar')}>工具栏</a></Button>
          <Button asChild variant="link"><a href={siteUrl('/components/settings-group')}>设置组</a></Button>
        </Stack>
      </section>
      <section id="palette">
        <h2>颜色</h2>
        <Stack direction="row" align="center" justify="between" wrap>
          <Swatches {...props} />
          <Text size="sm" tone="muted">{accents[theme.accent]} · {theme.dark ? '深色' : '浅色'}</Text>
        </Stack>
        <div className="color-samples">
          {colors.map(([name, token]) =>
            <div key={token}>
              <div className="swatch" style={{ background: 'var(' + token + ')' }} />
              <strong>{name}</strong><span>{token}</span>
            </div>)}
        </div>
        <p>在右上角的「外观」里调整主题色、圆角、阴影和动效。打开液态玻璃后，还能选择玻璃强度。下方的配置会随之更新，复制到项目里即可。</p>
        <Code lang="text" filename="index.html">{config}</Code>
        {styles && <Code filename="main.tsx">{styles}</Code>}
        <Code lang="css" filename="app.css">{':root { --radius: ' + theme.radius + 'px; }'}</Code>
      </section>
      <section id="type">
        <h2>文字和图标</h2>
        <p>中文使用系统字体，西文和数字使用 Geist。正文用常规字重，小标题用中等字重。下表最后一列是默认的字号和行高，单位为像素。</p>
        <div className="type-samples">
          {typeScale.map(([size, role, metrics, weight]) => (
            <div key={size}>
              <Text size={size} weight={weight}>{role}</Text>
              <Text size="sm" tone="muted">{size}</Text>
              <Text size="sm" tone="muted">{metrics}</Text>
            </div>
          ))}
        </div>
        <p>用 <code>as</code> 指定 HTML 标签，用 <code>size</code> 和 <code>weight</code> 设置字号和字重。图标从 Lucide 按名称引入。</p>
        <Code>{`import { Check } from 'lucide-react'
import { Button } from 'zoxui'

<Button size="icon" aria-label="确认"><Check aria-hidden /></Button>`}</Code>
        <Button aria-label="查看按钮用法" asChild variant="secondary">
          <a href={siteUrl('/components/button')}><Check />按钮用法</a>
        </Button>
      </section>
      <section id="controls">
        <h2>控件尺寸</h2>
        <p>同一行的控件用相同的 <code>size</code>。筛选栏用 sm，普通表单用 default，登录页用 lg。</p>
        <ControlSizes />
        <p>输入框悬停时有一层淡淡的中性阴影，聚焦时用光标和柔和的阴影提示位置。输入框和选择器都保留原底色。菜单用字色和字重标出当前项。</p>
      </section>
      <section id="spacing">
        <h2>间距</h2>
        <p>Stack 的 gap 每级为 4 像素。标签与输入框之间取 2，控件之间取 3 或 4，分组之间取 6 或 8。</p>
      </section>
      <section id="shadows">
        <h2>阴影</h2>
        <p>控件、卡片、菜单、弹窗依次抬高一层。在「外观」里调节全站阴影，玻璃高光会保留。</p>
        <div className="depth-samples">
          {(['xs', 'sm', 'md', 'lg'] as const).map((shadow, index) =>
            <Card key={shadow} shadow={shadow}>
              <Text size="sm">{['控件', '卡片', '菜单', '弹窗'][index]}</Text>
              <Text size="xs" tone="muted">{shadow}</Text>
            </Card>)}
        </div>
        <p>单独设置<a href={siteUrl('/components/card#example-shadow')}>卡片</a>或<a href={siteUrl('/components/toolbar#playground')}>工具栏</a>时，传 <code>shadow</code> 即可。省略时沿用组件默认值，<code>none</code> 去掉投影。</p>
        <Code>{`<Card shadow="sm">
  <CardContent>最近阅读</CardContent>
</Card>`}</Code>
        <p>全站调节时引入 <code>zoxui/shadows.css</code>。在 html 上设置 <code>data-shadow</code>，可选 none、soft、standard 和 strong。</p>
      </section>
      <section id="material">
        <h2>玻璃和透明度</h2>
        <p>切换背景，对比两种玻璃的透明度。拖动滑块改变照片亮度，液态玻璃上的文字会自动切换深浅。</p>
        <Materials />
        <Code>{`<Card variant="glass">
  <CardContent>毛玻璃</CardContent>
</Card>
<Card variant="liquid">
  <CardContent>液态玻璃</CardContent>
</Card>`}</Code>
        <p>在<a href={siteUrl('/components/card#playground')}>卡片</a>和<a href={siteUrl('/components/toolbar#playground')}>工具栏</a>里选择「全透」，只保留边缘高光和折射。背景细节较多时，试试「照片背景」，或查看<a href={siteUrl('/components/search-input#example-photo')}>搜索照片</a>的写法。</p>
        <p>液态玻璃的底色不透明度在浅色模式下为 4%，深色模式下为 7%。边缘折射默认为 8px，纯色背景会跳过折射。照片墙上可设 <code>{'refraction={0}'}</code>，保留高光和自动配色。</p>
        <p>视频或无法取色的跨域图片上，用 <code>foreground="light"</code> 固定浅色字，或用 <code>foreground="dark"</code> 固定深色字。</p>
        <p>用 <code>shine</code> 调整卡片或工具栏的边缘高光，设为 <code>0</code> 即可关闭。</p>
        <p>把<a href={siteUrl('/components/menu#example-floating')}>导航菜单</a>或<a href={siteUrl('/components/tabs#example-floating')}>选项卡</a>放在照片上时，给 <code>Menu</code> 或 <code>TabsList</code> 加上 <code>floating</code>，整组操作共用一层悬浮底板。按住当前项，沿着标签拖动，松手即可切换。</p>
        <p>全站开启液态玻璃时，引入 <code>zoxui/liquid.css</code>，在 html 上加 <code>data-liquid</code>。默认使用标准档。柔和档 <code>data-liquid="soft"</code> 会减弱高光，省去悬浮面板的背景滤镜和按住选中项时的折射。想让边缘更明显，用 <code>data-liquid="strong"</code>。</p>
        <p>移除 <code>data-liquid</code> 即可关闭全局效果。单独设置了 <code>variant="liquid"</code> 的组件仍会保留玻璃材质。</p>
        <p>开启「降低透明度」后改用实色背景。不支持 SVG 背景滤镜时跳过折射。</p>
      </section>
      <section id="animation">
        <h2>动效</h2>
        <p>在右上角选择动效，也可以在 html 上设置 <code>data-motion</code>。不设置时使用标准档。轻柔（subtle）缩短过渡，去掉回弹。灵动（expressive）延长切换和回弹。关闭（off）直接显示结果。</p>
        <p>标准档下，按压反馈用 100 毫秒，切换选项和返回列表用 160 毫秒，展开详情或抽屉用 240 毫秒。按住菜单、选项卡或筛选组的当前项，底板会放大。拖动时可以预览，松手后切换到最近的可用项。标签页的新内容会淡入。切换筛选条件或预览时，给 Tabs 设置 <code>animateContent={'{false}'}</code>，保留面板原貌。系统开启「减少动态效果」后会跳过过渡。</p>
        <div className="starter-preview"><Suspense><MotionDemo /></Suspense></div>
        <Button size="sm" variant="link" asChild><a href={siteUrl('/components/motion')}>查看用法</a></Button>
      </section>
    </>
  )
}
