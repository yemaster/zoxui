import { useId, useState } from 'react'
import {
  BookOpen, Braces, CirclePlay, History, Link2, ListChecks, ListFilter, Type,
} from 'lucide-react'
import {
  Button, Checkbox, HandbookBlock, Input, Label, Stack, Table, TableBody,
  TableCell, TableHead, TableHeader, TableRow, Text, type HandbookChapter,
} from 'zoxui'

function FilterExample() {
  const id = useId()
  const [city, setCity] = useState('Rome')
  const [coast, setCoast] = useState(true)
  const url = new URL('https://example.com/photos')
  if (city.trim()) url.searchParams.set('city', city.trim())
  if (coast) url.searchParams.set('tag', 'coast')

  return (
    <Stack gap={4}>
      <Stack gap={2}>
        <Label htmlFor={id}>城市</Label>
        <Input id={id} value={city} onChange={event => setCity(event.target.value)} />
      </Stack>
      <Stack direction="row" align="center" justify="between" wrap>
        <Label>
          <Checkbox checked={coast} onCheckedChange={value => setCoast(value === true)} />
          仅看海岸照片
        </Label>
        <Button size="sm" variant="secondary" onClick={() => { setCity(''); setCoast(false) }}>清空筛选</Button>
      </Stack>
      <Text size="sm" role="status">{url.href}</Text>
    </Stack>
  )
}

function MethodTable() {
  const rows = [
    ['get', '读取第一个值', '字符串或 null'],
    ['getAll', '读取同名参数的所有值', '字符串数组'],
    ['has', '检查参数是否存在', '布尔值'],
    ['set', '设置新值，替换所有同名参数', 'undefined'],
    ['append', '在末尾添加一个值', 'undefined'],
    ['delete', '删除指定参数', 'undefined'],
    ['toString', '把参数转成字符串', '不含问号的字符串'],
  ]
  return (
    <Table aria-label="URLSearchParams 常用方法">
      <TableHeader>
        <TableRow>
          <TableHead scope="col">方法</TableHead>
          <TableHead scope="col">用途</TableHead>
          <TableHead scope="col">返回值</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(row => (
          <TableRow key={row[0]}>
            {row.map(value => <TableCell key={value}>{value}</TableCell>)}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

const chapters: HandbookChapter[] = [
  {
    id: 'start', group: '入门', icon: <CirclePlay />, label: '快速开始', title: '用 URL 保存筛选条件',
    summary: '把城市和主题写进相册链接。朋友打开链接，就能看到你筛选出的照片。',
    sections: [
      {
        id: 'create', title: '生成相册链接',
        body: '用 searchParams 设置 city=Rome 和 tag=coast，分享罗马的海岸照片。',
        code: {
          JavaScript: `const url = new URL('https://example.com/photos')
const params = url.searchParams
params.set('city', 'Rome')
params.set('tag', 'coast')

console.log(url.href)`,
          TypeScript: `const url: URL = new URL('https://example.com/photos')
const params: URLSearchParams = url.searchParams
params.set('city', 'Rome')
params.set('tag', 'coast')

console.log(url.href)`,
        },
      },
      {
        id: 'preview', title: '换个城市试试',
        body: '把 Rome 换成 Naples，看看下面的链接有什么变化。点击「清空筛选」，问号和参数都会消失。',
        example: <FilterExample />,
      },
      {
        id: 'read', title: '还原筛选条件',
        body: '从地址栏读取 city 和 tag。没有 city 就把城市留空，tag 为 coast 时勾选「仅看海岸照片」。',
        code: {
          JavaScript: `const params = new URL(location.href).searchParams
const city = params.get('city') ?? ''
const coast = params.get('tag') === 'coast'`,
          TypeScript: `const params = new URL(location.href).searchParams
const city: string = params.get('city') ?? ''
const coast: boolean = params.get('tag') === 'coast'`,
        },
        note: 'JavaScript 示例可在浏览器控制台运行。预览只生成链接，不会加载照片。',
      },
    ],
  },
  {
    id: 'parse', group: '入门', icon: <Link2 />, title: '解析地址',
    summary: '拿到相册链接后，怎么读出路径和筛选条件？',
    sections: [
      {
        id: 'absolute', title: '拆开完整链接', body: '这里的 /photos 是相册路径，?page=2 指定第 2 页，#top 指向页内位置。',
        code: { JavaScript: `const url = new URL('https://example.com/photos?page=2#top')
console.log(url.pathname) // /photos
console.log(url.search)   // ?page=2
console.log(url.hash)     // #top` },
      },
      {
        id: 'relative', title: '补全相对路径', body: '把基础地址传给 URL。这里的 photos 相对于 /travel/，/photos 则从网站根目录算起。',
        code: { JavaScript: `const base = 'https://example.com/travel/'
new URL('photos', base).pathname  // /travel/photos
new URL('/photos', base).pathname // /photos` },
        note: '去掉 travel 后的斜线，两种写法都会得到 /photos。',
      },
      {
        id: 'query', title: '只读取查询参数', body: '只有 ?city=Rome 时，直接用 URLSearchParams 就能读出城市名。',
        code: { JavaScript: `const filters = new URLSearchParams('?city=Rome')
console.log(filters.get('city')) // Rome` },
      },
    ],
  },
  {
    id: 'update', group: '查询参数', icon: <Braces />, title: '读取与更新',
    summary: '打开相册时读取筛选条件。换了城市，再把页码改回 1。',
    sections: [
      {
        id: 'missing', title: '留空和省略参数', body: '读取 q= 会得到空字符串。链接里没有 city，get 返回 null，这时 ?? 才会用「全部」作为默认值。',
        code: { JavaScript: `const params = new URLSearchParams('q=')
params.get('q') ?? '全部'    // ''
params.get('city') ?? '全部' // '全部'` },
      },
      {
        id: 'replace', title: '换城市时回到第一页', body: '用 set 把 Rome 改成 Milan，再把页码改成 1。其他条件不变。',
        code: { JavaScript: `const url = new URL('https://example.com/?page=3&city=Rome')
url.searchParams.set('city', 'Milan')
url.searchParams.set('page', '1')
console.log(url.search) // ?page=1&city=Milan` },
      },
      {
        id: 'clear', title: '省略默认页码', body: '相册默认打开第一页时，可以删除 page=1，只保留 city=Milan。',
        code: { JavaScript: `const params = new URLSearchParams('page=1&city=Milan')
params.delete('page')
console.log(params.toString()) // city=Milan` },
      },
    ],
  },
  {
    id: 'multiple', group: '查询参数', icon: <ListFilter />, title: '多值筛选',
    summary: '同时选择「海岸」和「城市」时，每个主题各写一个 tag。即使主题名带逗号，也能分开读取。',
    sections: [
      {
        id: 'append', title: '添加主题', body: '用 append 依次添加 tag，链接会保留选择的顺序。',
        code: { JavaScript: `const params = new URLSearchParams()
params.append('tag', 'coast')
params.append('tag', 'city')
console.log(params.toString()) // tag=coast&tag=city` },
      },
      {
        id: 'get-all', title: '读取所有主题', body: 'get 只读到 coast，getAll 还能读到 city。没有 tag 时，getAll 返回空数组。',
        code: { JavaScript: `const params = new URLSearchParams('tag=coast&tag=city')
console.log(params.getAll('tag')) // ['coast', 'city']` },
      },
      {
        id: 'rewrite', title: '更新主题', body: '先删除旧的 tag，再写入新选的主题。用 Set 去重，每个主题只写一次。',
        code: {
          JavaScript: `function setTags(params, tags) {
  params.delete('tag')
  for (const tag of new Set(tags)) params.append('tag', tag)
}`,
          TypeScript: `function setTags(params: URLSearchParams, tags: string[]) {
  params.delete('tag')
  for (const tag of new Set(tags)) params.append('tag', tag)
}`,
        },
      },
    ],
  },
  {
    id: 'encoding', group: '查询参数', icon: <Type />, title: '编码与空格',
    summary: '搜索词里有空格或加号时，直接把原文交给 URLSearchParams。',
    sections: [
      {
        id: 'spaces', title: '空格去了哪里？', body: 'toString 把 Lake Como 写成 Lake+Como。用 get 读取搜索词时，两词之间仍是空格。',
        code: { JavaScript: `const params = new URLSearchParams()
params.set('q', 'Lake Como')
console.log(params.toString()) // q=Lake+Como
console.log(params.get('q'))   // Lake Como` },
      },
      {
        id: 'plus', title: '保留加号', body: '直接解析 q=C++ 会把加号当作空格。用 set 写入 C++，每个加号都会编码为 %2B。',
        code: { JavaScript: `const params = new URLSearchParams()
params.set('q', 'C++')
console.log(params.toString()) // q=C%2B%2B` },
      },
      {
        id: 'double', title: '避免重复编码', body: '先把加号写成 %2B，生成链接时百分号又会变成 %25，结果就是 %252B。',
        code: { JavaScript: `const params = new URLSearchParams()
params.set('q', '%2B')
console.log(params.toString()) // q=%252B` },
      },
    ],
  },
  {
    id: 'history', group: '页面集成', icon: <History />, title: '浏览历史',
    summary: '切换相册后，点「后退」应该回到上一本相册。缩放照片时，不必记下每次调整。',
    sections: [
      {
        id: 'replace', title: '调整缩放比例', body: '用 replaceState 把缩放比例改为 80%，不增加浏览记录。示例会修改地址栏，请在本地相册页试用。',
        code: { JavaScript: `const url = new URL(location.href)
url.searchParams.set('zoom', '80')
history.replaceState(history.state, '', url)` },
      },
      {
        id: 'push', title: '切换相册', body: '用 pushState 为夏季相册新增一条记录。新地址必须与当前页同源。更新地址后，别忘了加载新相册。',
        code: { JavaScript: `const url = new URL(location.href)
url.searchParams.set('album', 'summer')
history.pushState(null, '', url)` },
      },
      {
        id: 'back', title: '前进和后退', body: '监听 popstate，前进或后退时重新读取相册名。调用 pushState 或 replaceState 不会触发这个事件。',
        code: { JavaScript: `function readAlbum() {
  const params = new URLSearchParams(location.search)
  console.log(params.get('album') ?? 'all')
}
readAlbum()
window.addEventListener('popstate', readAlbum)` },
        note: '离开相册页时，记得用 removeEventListener 移除监听器。',
      },
    ],
  },
  {
    id: 'validation', group: '页面集成', icon: <ListChecks />, title: '检查输入',
    summary: '旧链接缺少参数或参数有误时，用默认值打开相册。',
    sections: [
      {
        id: 'number', title: '检查页码', body: '把 page 转成数字，检查它是否为安全范围内的正整数。这里的 -2 无效，所以回到第一页。',
        code: { JavaScript: `const params = new URLSearchParams('page=-2')
const value = Number(params.get('page'))
const page = Number.isSafeInteger(value) && value > 0 ? value : 1` },
      },
      {
        id: 'options', title: '选择显示方式', body: '只有 view=list 时才显示列表，其他情况都用网格。',
        code: { JavaScript: `const params = new URLSearchParams(location.search)
const view = params.get('view') === 'list' ? 'list' : 'grid'` },
      },
      {
        id: 'tests', title: '核对搜索词', body: '把「海岸 + 山谷 & 小镇」写进链接再读出来，检查空格、加号和 & 有没有变化。',
        code: { JavaScript: `const keyword = '海岸 + 山谷 & 小镇'
const params = new URLSearchParams({ q: keyword })
const restored = new URLSearchParams(params.toString())
console.assert(restored.get('q') === keyword)` },
      },
    ],
  },
  {
    id: 'methods', group: '页面集成', icon: <BookOpen />, title: '方法速查',
    summary: '用 set 设置城市，用 append 逐个添加主题。',
    sections: [
      {
        id: 'table', title: '常用方法', body: 'set、append 和 delete 都会直接修改原来的参数。', example: <MethodTable />,
      },
      {
        id: 'clone', title: '复制参数', body: '把副本的页码改成 1，原来的页码仍是 3。',
        code: { JavaScript: `const source = new URLSearchParams('page=3')
const copy = new URLSearchParams(source)
copy.set('page', '1')
console.log(source.get('page')) // 3` },
      },
      {
        id: 'iterate', title: '逐个读取参数', body: 'for…of 会按顺序读到两次 tag，第一次是 sea，第二次是 sky。',
        code: { JavaScript: `const params = new URLSearchParams('tag=sea&tag=sky')
for (const [key, value] of params) {
  console.log(key, value)
}` },
      },
    ],
  },
]

export function DocsExample() {
  return (
    <HandbookBlock
      brand="Web Atlas"
      chapters={chapters}
      anchorPrefix="url"
      reference={{ label: 'MDN 参考', href: 'https://developer.mozilla.org/zh-CN/docs/Web/API/URLSearchParams' }}
    />
  )
}
