import { lazy, Suspense } from 'react'
import { ChevronRight } from 'lucide-react'
import { Button, Stack } from 'zoxui'
import { siteUrl } from '../app/router'
import Photo from './Photo'
import './home.css'

const Showcase = lazy(() => import('./Showcase'))

export default function Home() {
  return (
    <main className="home">
      <section className="hero" aria-label="Zox UI 组件库">
        <h1>Zox UI</h1>
        <Stack direction="row" align="center" gap={6} className="hero-actions">
          <Button size="lg" asChild><a href={siteUrl('/docs/installation')}>快速开始</a></Button>
          <Button size="lg" variant="link" asChild><a href={siteUrl('/components')}>浏览组件<ChevronRight /></a></Button>
        </Stack>
        <Photo />
      </section>
      <section className="gallery" aria-labelledby="examples-title">
        <div className="gallery-heading">
          <h2 id="examples-title">组件示例</h2>
          <Button asChild variant="link"><a href={siteUrl('/components')}>全部组件<ChevronRight /></a></Button>
        </div>
        <Suspense><Showcase /></Suspense>
      </section>
    </main>
  )
}
