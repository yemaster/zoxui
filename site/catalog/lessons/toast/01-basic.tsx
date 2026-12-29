// 提示保存成功
// 在应用入口放一个 `Toaster`。草稿保存成功后，调用 `toast.success` 显示通知。
import { Button, toast } from 'zoxui'

export default function Example() {
  return <Button onClick={() => toast.success('草稿已保存')}>保存草稿</Button>
}
