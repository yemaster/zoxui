import { MailInbox, type InboxMessage } from 'zoxui'

const messages: InboxMessage[] = [
  {
    id: 'lake', sender: '沈知夏', email: 'xia@example.com', time: '10:26', subject: '《山间》的封面选这张怎么样？',
    body: '林舟，早上好。\n\n上周在湖边拍的照片我都整理好了，最喜欢附件里这张。\n\n我想把它铺满封面和封底，书名放在湖面上。你觉得呢？',
    attachment: { name: 'alpine.webp', url: '/alpine.webp', image: true },
  },
  {
    id: 'print', sender: '陈远', email: 'yuan@example.com', time: '09:48', subject: '样书寄出了',
    unread: true, starred: true, body: '我把两本样书寄到工作室了，明天应该能到。\n\n一本用了自然白的纸，另一本用了米白的。收到后麻烦你拿到窗边比一比，看看哪本照片的暗部更清楚。',
  },
  {
    id: 'type', sender: '周禾', email: 'he@example.com', time: '昨天', subject: '内页排版调整',
    body: '我把图注移到了书页外侧，也把目录改成了单栏。\n\n还有两页留白，适合放路线草图。', draft: '目录就用单栏吧，路线图我来画。',
  },
  {
    id: 'meet', sender: '编辑部', email: 'studio@example.com', time: '昨天', subject: '周五选题会',
    unread: true, body: '周五下午两点，三楼小会议室。\n\n这次讨论秋季刊的选题，每个人带一组自己拍的街区照片即可。',
  },
  {
    id: 'store', sender: '岸边书店', email: 'shop@example.com', time: '周二', subject: '新书分享会场地确认',
    starred: true, body: '周日下午靠窗的座位给你们留好了。店里有投影仪和两支麦克风，麻烦提前半小时过来试音。',
  },
  {
    id: 'trail', sender: '宋遥', email: 'yao@example.com', time: '周一', subject: '下一段徒步路线',
    body: '这次沿河谷向北走，第一晚住在林场旁边。第二天清晨出发，沿旧铁路返回。',
  },
  {
    id: 'captions', sender: '周禾', email: 'he@example.com', time: '周一', subject: '有两张照片还缺地名',
    body: '第 18 页和第 24 页的照片是在同一个村子拍的吗？我想把地名补到图注里。',
  },
  {
    id: 'proof', sender: '陈远', email: 'yuan@example.com', time: '上周', subject: '扉页的纸样',
    body: '米白色那张放在样册最后。你在日光下看一眼，和封面的颜色搭不搭？',
  },
  {
    id: 'train', sender: '宋遥', email: 'yao@example.com', time: '上周', subject: '去林场的早班车',
    body: '我查了时刻表，周六早上七点半还有一班车。咱们七点在东站门口见吧。',
  },
  {
    id: 'archive', sender: '林间工作室', email: 'office@example.com', time: '上周', subject: '春季刊已归档',
    archived: true, body: '春季刊的印刷文件、配图和封面都放在共享文件夹里了。大家辛苦了。',
  },
]

export function DrawerExample() {
  return <MailInbox brand="信箱" account="zhou@example.com" messages={messages} />
}
