// 只显示图标
// 如果只想显示图标，可以用 `aria-label` 让读屏软件读出「正在加载评论」。
import { Spinner } from 'zoxui'

export default function Example() {
  return <Spinner aria-label="正在加载评论" />
}
