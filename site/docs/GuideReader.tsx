import { SectionOutline } from '../../src/blocks/outline'
import { useLayoutEffect, useMemo } from 'react'
import type { ThemeProps } from '../app/theme'
import { AgentGuide, Design, Installation, Introduction } from './Guides'
import './docs.css'

const headings: Record<string, Record<string, string>> = {
  '/docs': { overview: 'Zox UI', start: '设置组', compose: '相关文档' },
  '/docs/installation': { install: '添加依赖', styles: '按需引入', example: '统一入口' },
  '/design': { workspace: '桌面布局', palette: '颜色', type: '文字和图标', controls: '控件尺寸', spacing: '间距', shadows: '阴影', material: '玻璃和透明度', animation: '动效' },
  '/agent': { setup: '接入 Codex', context: '指令示例', trial: '生成结果', tools: '命令行工具', reference: '本地参考', extend: '扩展组件' },
}

export function Outline({ path }: { path: string }) {
  const items = useMemo(() => Object.entries(headings[path]).map(([id, title]) => ({ id, title })), [path])
  return <SectionOutline items={items} />
}

export default function GuideReader({ path, ...theme }: ThemeProps & { path: string }) {
  useLayoutEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [path])
  return (
    <article key={path}>
      {path === '/docs' && <Introduction />}
      {path === '/docs/installation' && <Installation />}
      {path === '/design' && <Design {...theme} />}
      {path === '/agent' && <AgentGuide />}
    </article>
  )
}
