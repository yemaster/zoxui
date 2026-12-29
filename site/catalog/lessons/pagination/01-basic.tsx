// 计算总页数
// 这里有 72 条记录（`total`），每页显示 20 条（`pageSize`），一共 4 页。页码从 1 开始。
import { Pagination } from 'zoxui'

export default function Example() {
  return <Pagination total={72} pageSize={20} />
}
