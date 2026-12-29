// 紧凑分页
// 开启 `compact` 后，只显示当前页、总页数和前后翻页按钮。
import { Pagination } from 'zoxui'

export default function Example() {
  return <Pagination total={15} pageSize={1} compact aria-label="相册分页" />
}
