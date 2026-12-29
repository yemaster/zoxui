export const guides = [
  { label: '介绍', href: '/docs', name: 'Introduction' },
  { label: '安装', href: '/docs/installation', name: 'Installation' },
  { label: '设计规范', href: '/design', name: 'Design' },
  { label: 'Agent 指南', href: '/agent', name: 'Agent' },
]

export const layouts = [
  {
    slug: 'landing', module: 'product', title: '产品首页', name: 'LandingLayout', slots: 'title · header · media · actions · children · footer',
    block: 'ProductShowcase', propsList: 'brand · name · category · price · currency · finishes · design · specs · onCheckout',
    assets: ['sona.webp', 'sand.webp', 'navy.webp'],
  },
  {
    slug: 'top-nav', module: 'gallery', title: '照片图库', name: 'TopNav', slots: 'brand · items · actions · sticky · collapseAt · navigationLabel',
    block: 'PhotoGallery', propsList: 'brand · photos · defaultFavorites · onFavoritesChange',
    assets: ['clay.webp', 'alpine.webp', 'daybreak.webp', 'coast.webp'],
  },
  {
    slug: 'auth', module: 'account', title: '登录注册', name: 'AuthLayout', slots: 'title · brand · cover · footer · children',
    block: 'AccountBlock', propsList: 'brand · cover · coverAlt · caption · defaultMode · onModeChange · onSubmit',
    assets: ['coast.webp'],
  },
  {
    slug: 'admin', module: 'admin', title: '管理后台', name: 'AdminLayout', slots: 'title · header · actions · metrics · children',
    block: 'SalesDashboard', propsList: 'brand · orders · asOf · defaultPeriod · onPeriodChange · onOrderOpen',
    assets: [],
  },
  {
    slug: 'drawer', module: 'inbox', title: '侧栏与底部导航', name: 'DrawerLayout', slots: 'title · brand · items · actions · sidebarFooter · draggable · children',
    block: 'MailInbox', propsList: 'brand · account · messages · onMessageChange',
    assets: ['alpine.webp'],
  },
  {
    slug: 'docs', module: 'handbook', title: '文档页', name: 'DocsLayout', slots: 'header · items · toc · children',
    block: 'HandbookBlock', propsList: 'brand · chapters · defaultChapter · anchorPrefix · reference · onNavigate',
    assets: [],
  },
]
export type LayoutItem = (typeof layouts)[number]

export const nav = [
  { label: '文档', href: '/docs' },
  { label: '组件', href: '/components' },
  { label: '布局', href: '/layouts' },
  { label: '设计规范', href: '/design' },
  { label: 'Agent', href: '/agent' },
]
