// 拖动切换分类
// 把 `defaultValue` 设为 `all`，默认选中「全部」。按住「全部」时会出现底板，拖到「照片」再松手，筛选条件才会改变。
import { FilterGroup } from 'zoxui'

const options = [
  { value: 'all', label: '全部' },
  { value: 'photo', label: '照片' },
  { value: 'video', label: '视频' },
]

export default function Example() {
  return <FilterGroup aria-label="素材类型" options={options} defaultValue="all" />
}
