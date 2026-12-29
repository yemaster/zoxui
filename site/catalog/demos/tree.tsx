import { Tree } from 'zoxui'

const items = [
  { value: 'art', label: '设定集', children: [
    { value: 'characters', label: '角色' },
    { value: 'scenes', label: '场景' },
  ] },
  { value: 'notes', label: '制作笔记' },
]

export default function TreeDemo() {
  return <Tree items={items} aria-label="影片资料" defaultExpandedKeys={['art']} defaultValue="scenes" />
}
