// 标出当前步骤
// `current` 从 0 开始计数。这里设为 1，表示已经上传文件，正在检查数据。
import { Steps } from 'zoxui'

const items = ['上传文件', '检查数据', '导入']

export default function Example() {
  return <Steps items={items} current={1} />
}
