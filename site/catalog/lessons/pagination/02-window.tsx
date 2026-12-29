// 省略部分页码
// 超过 7 页时，分页栏会用省略号代替部分页码。这里用 `defaultPage={12}` 让第 12 页默认选中。
import { Pagination } from 'zoxui'

export default function Example() {
  return <Pagination total={500} defaultPage={12} showTotal />
}
