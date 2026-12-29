import { Steps } from 'zoxui'

const items = ['选图', '裁剪', '导出']

export default function StepsDemo() {
  return <Steps items={items} current={1} aria-label="照片处理进度" />
}
