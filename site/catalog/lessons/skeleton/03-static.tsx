// 关闭动画
// 设置 `animate={false}` 可以关闭动画。如果你在系统里开启了「减少动态效果」，骨架屏也会保持静止。
import { Skeleton } from 'zoxui'

export default function Example() {
  return <Skeleton lines={2} animate={false} />
}
