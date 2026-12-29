// 说明哪里出错了
// 用 `status="error"` 标出出错的步骤，在 `description` 里告诉用户怎么改。
import { Steps } from 'zoxui'

const items = [
  '上传文件',
  { label: '检查数据', description: '第 3 行缺少姓名，请补上后重试。' },
  '导入通讯录',
]

export default function Example() {
  return <Steps items={items} current={1} status="error" orientation="vertical" />
}
