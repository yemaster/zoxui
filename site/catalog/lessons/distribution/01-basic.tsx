// 比较两种报名方式
// 把现场和线上报名的人数传给 `segments`，组件会算出各自的占比。
import { Distribution } from 'zoxui'

const segments = [
  { label: '现场', value: 48 },
  { label: '线上', value: 24 },
]

export default function Example() {
  return <Distribution segments={segments} label="报名方式" />
}
