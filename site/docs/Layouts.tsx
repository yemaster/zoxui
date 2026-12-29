import { lazy, memo, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, BookOpen, Code2, Download, Maximize2, Monitor, PanelsTopLeft, Smartphone } from 'lucide-react'
import {
  Button, Popover, PopoverContent, PopoverTrigger, Tabs, TabsContent, TabsList, TabsTrigger,
  Text, Toolbar, ToolbarButton,
} from 'zoxui'
import { layouts, type LayoutItem } from '../app/links'
import { navigate, routePath, siteUrl } from '../app/router'
import { useContentTransition } from '../../src/components/foundations/use-content-transition'
import './layouts.css'

const Source = lazy(() => import('./LayoutSource'))

const references: Record<string, string[][]> = {
  landing: [
    ['Apple · AirPods Max', 'https://www.apple.com.cn/airpods-max/', '首屏展示产品大图，切换颜色时产品位置不变。'],
    ['B&O · Beoplay H100', 'https://www.bang-olufsen.com/en/us/headphones/beoplay-h100', '价格紧挨购买按钮，材质细节用特写展示。'],
  ],
  'top-nav': [
    ['Unsplash', 'https://unsplash.com/', '搜索框和分类放在顶部，照片按网格排列。'],
    ['Pexels', 'https://www.pexels.com/', '鼠标悬停时显示收藏按钮，打开大图后可直接下载。'],
  ],
  auth: [
    ['shadcn/ui · Login 04', 'https://ui.shadcn.com/blocks/login#login-04', '在电脑上，表单和图片各占一栏，可以分别调整宽度。'],
    ['Unsplash', 'https://unsplash.com/login', '「忘记密码」放在密码标签旁，注册入口放在表单下方。'],
    ['Dribbble', 'https://dribbble.com/session/new', '图注叠在照片上，切换表单时照片保持不动。'],
  ],
  admin: [
    ['Shopify', 'https://help.shopify.com/en/manual/reports-and-analytics/shopify-reports/overview-dashboard', '换个日期范围，数字和趋势图会一起更新，方便和上一期比较。'],
    ['Stripe', 'https://docs.stripe.com/dashboard/basics', '从订单详情返回列表时保留查询条件。'],
    ['shadcn/ui · Dashboard', 'https://ui.shadcn.com/examples/dashboard', '关键指标和趋势图放在上方，下面列出明细。'],
  ],
  drawer: [
    ['Apple · 邮件', 'https://support.apple.com/zh-cn/guide/iphone/iph057d5e515/ios', '邮箱名和常用操作放在同一行，给邮件列表多留一些空间。'],
    ['Apple · 标签栏', 'https://developer.apple.com/design/human-interface-guidelines/tab-bars', '手机上从底部切换邮箱。开启液态玻璃后，邮件从整条标签栏下方滚过。'],
    ['Linear · Inbox', 'https://linear.app/docs/inbox', '在阅读区直接标记未读或归档邮件。'],
    ['Things', 'https://culturedcode.com/things/', '收起侧栏，给正在阅读的内容留出空间。'],
  ],
  docs: [
    ['Mintlify', 'https://www.mintlify.com/docs/quickstart', '左侧按主题列出文章，点击右侧目录就能跳到某一小节。'],
    ['Resend', 'https://resend.com/docs/send-with-nodejs', '示例代码紧跟对应的步骤，文末链接到下一篇。'],
    ['Stripe API', 'https://docs.stripe.com/api', '切换示例语言时保留当前章节。'],
  ],
}

function Inspiration({ item }: { item: LayoutItem }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" aria-label="设计参考" title="设计参考">
          <BookOpen aria-hidden /><span>参考</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="layout-sources" aria-label="设计参考">
        <Text as="strong" weight="semibold">{item.title} · 设计参考</Text>
        {references[item.slug].map(([name, url, note]) => (
          <a key={url} href={url} target="_blank" rel="noreferrer">
            <b>{name}<ArrowUpRight size={16} aria-hidden /></b>
            <Text size="sm" tone="muted">{note}</Text>
          </a>
        ))}
      </PopoverContent>
    </Popover>
  )
}

// One same-origin browsing context for the whole gallery. Only the example module changes.
const LiveFrame = memo(function LiveFrame({ item, paused }: { item: LayoutItem; paused: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const path = '/preview/' + item.slug
  const [initialPath] = useState(() => siteUrl(path))
  function sync() {
    if (paused) return
    const win = frame.current?.contentWindow
    if (!win) return
    const current = routePath(win.location.pathname)
    if (!current.startsWith('/preview/') || current === path) return
    win.history.replaceState(null, '', siteUrl(path))
    win.dispatchEvent(new Event('popstate'))
  }
  useLayoutEffect(sync, [path, paused])
  return <iframe ref={frame} title={item.title + '预览'} onLoad={sync} src={initialPath} />
})

export default function Layouts({ item }: { item: LayoutItem }) {
  const [mobile, setMobile] = useState(false)
  const [source, setSource] = useState(false)
  const preview = useContentTransition(source ? null : mobile)
  useEffect(() => {
    document.title = item.title + ' · 页面布局 · Zox UI'
  }, [item])
  return (
    <main className="layout-browser">
      <div className="layout-heading">
        <h1>页面布局</h1>
        <div className="layout-tools">
          {!source && (
            <Toolbar aria-label="设备" className="devices">
              <ToolbarButton aria-label="桌面预览" aria-pressed={!mobile} title="桌面预览"
                onClick={() => setMobile(false)}><Monitor aria-hidden /></ToolbarButton>
              <ToolbarButton aria-label="手机预览" aria-pressed={mobile} title="手机预览"
                onClick={() => setMobile(true)}><Smartphone aria-hidden /></ToolbarButton>
            </Toolbar>
          )}
          <Inspiration item={item} />
          <Button variant="ghost" size="sm" aria-label={source ? '预览' : '源码'} aria-pressed={source} onClick={() => setSource(!source)}>
            {source ? <PanelsTopLeft aria-hidden /> : <Code2 aria-hidden />}<span>{source ? '预览' : '源码'}</span>
          </Button>
          <Button asChild variant="ghost" size="icon-sm">
            <a title="独立预览" aria-label="独立预览" href={siteUrl('/preview/' + item.slug)} target="_blank" rel="noreferrer">
              <Maximize2 aria-hidden />
            </a>
          </Button>
          <Button asChild size="sm" className="layout-download">
            <a href={siteUrl('/zoxui-' + item.slug + '.zip')} aria-label="下载模板" title="下载模板" download>
              <Download aria-hidden /><span>下载模板</span>
            </a>
          </Button>
        </div>
      </div>
      <Tabs className="layout-tabs" value={item.slug} animateContent={false}
        onValueChange={slug => navigate('/layouts/' + slug, { preserveScroll: true })}>
        <TabsList variant="line" aria-label="页面布局">
          {layouts.map(option => <TabsTrigger value={option.slug} key={option.slug}>{option.title}</TabsTrigger>)}
        </TabsList>
        <TabsContent value={item.slug}>
          <div className="frame-box" data-mobile={mobile} hidden={source} ref={source ? undefined : preview}>
            <LiveFrame item={item} paused={source} />
          </div>
          {source && <Suspense fallback={<p role="status">正在载入源码</p>}><Source item={item} /></Suspense>}
        </TabsContent>
      </Tabs>
    </main>
  )
}
