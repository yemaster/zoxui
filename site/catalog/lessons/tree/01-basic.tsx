// 按地区查找取景地
// `defaultExpandedKeys` 让「东京」和「新宿」默认展开。选中「新宿御苑」，收起「新宿」再展开，原来的选择还在。
import { Tree } from 'zoxui'

const items = [
  { value: 'tokyo', label: '东京', children: [
    { value: 'shinjuku', label: '新宿', children: [
      { value: 'stairs', label: '须贺神社的阶梯' },
      { value: 'garden', label: '新宿御苑' },
    ] },
    { value: 'meguro', label: '目黑川' },
  ] },
  { value: 'kamakura', label: '镰仓高校前' },
]

export default function Example() {
  return <Tree items={items} aria-label="取景地" defaultExpandedKeys={['tokyo', 'shinjuku']} defaultValue="stairs" />
}
