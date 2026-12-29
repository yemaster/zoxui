// 紧凑的章节目录
// 用 `size="sm"` 缩小行高，`showIcon={false}` 隐藏图标。按方向键浏览章节，按回车选中。
import { Tree } from 'zoxui'

const items = [
  { value: 'camera', label: '第一章　相机', children: [
    { value: 'focal', label: '焦距' },
    { value: 'shutter', label: '快门速度' },
  ] },
  { value: 'composition', label: '第二章　构图', children: [
    { value: 'thirds', label: '三分法' },
    { value: 'lines', label: '引导线' },
  ] },
]

export default function Example() {
  return <Tree items={items} aria-label="摄影入门" size="sm" showIcon={false}
    expandOnClick defaultValue="focal" defaultExpandedKeys={['camera']} />
}
