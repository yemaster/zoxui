import { lazy, memo, StrictMode, Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Layers, LoaderCircle } from 'lucide-react'
import { Scrollbar, TopNav } from 'zoxui'
import '../src/styles.css'
import '../src/liquid.css'
import '../src/shadows.css'
import './app/site.css'
import Docs from './docs/Docs'
import SearchBox from './app/Search'
import { routeLinks, siteUrl, usePath } from './app/router'
import { layouts, nav } from './app/links'
import { ThemeActions, useTheme } from './app/theme'

const Home = memo(lazy(() => import('./home/Home')))
const Layouts = memo(lazy(() => import('./docs/Layouts')))
const Preview = memo(lazy(() => import('./docs/Preview')))

function App() {
  const path = usePath()
  const theme = useTheme()
  useEffect(() => {
    document.addEventListener('click', routeLinks)
    return () => document.removeEventListener('click', routeLinks)
  }, [])
  useEffect(() => {
    if (path === '/') document.title = 'Zox UI · React 组件库'
  }, [path])

  const pending = <div className="pending" role="status" aria-label="正在加载"><LoaderCircle className="zx-spinner" /></div>
  if (path.startsWith('/preview/')) {
    return <Suspense fallback={pending}><Preview slug={path.slice(9)} /></Suspense>
  }

  const layout = path === '/layouts' ? layouts[0] : layouts.find(item => path === '/layouts/' + item.slug)
  return (
    <>
      <Scrollbar />
      <TopNav className="main-head" brand={
        <a href={siteUrl('/')} className="wordmark" aria-label="Zox UI 首页">
          <Layers size={20} aria-hidden />Zox UI
        </a>
      } items={nav.map(({ href, label }) => ({ label, href: siteUrl(href), active: path.startsWith(href) }))}
        actions={<><SearchBox /><ThemeActions {...theme} /></>} />
      <Suspense fallback={pending}>
        {path === '/' ? <Home /> : layout ? <Layouts item={layout} /> : <Docs path={path} {...theme} />}
      </Suspense>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
