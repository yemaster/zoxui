// 在图标旁显示文字
// 用 `label` 说明正在做什么。即使关掉动画，仍然能看到「正在连接打印机」。
import { Spinner } from 'zoxui'

export default function Example() {
  return <Spinner size="sm" label="正在连接打印机" />
}
