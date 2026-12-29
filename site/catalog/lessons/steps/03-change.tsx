// 点击步骤切换
// 点击「封面」或「正文」时，`onStepChange` 会更新当前步骤。「发布」设了 `disabled`，暂时不能选。
import { useState } from 'react'
import { Steps } from 'zoxui'

const items = ['封面', '正文', { label: '发布', disabled: true }]

export default function Example() {
  const [current, setCurrent] = useState(1)
  return <Steps items={items} current={current} onStepChange={setCurrent} />
}
