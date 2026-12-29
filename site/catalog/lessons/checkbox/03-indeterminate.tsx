// 全选和部分选中
// 只勾选「照片」时，全选框的 `checked` 是 `indeterminate`。再勾选「视频」，全选框就会打勾。
import { useState } from 'react'
import { Checkbox, Label, Stack } from 'zoxui'

export default function Example() {
  const [photos, setPhotos] = useState(true)
  const [videos, setVideos] = useState(false)

  return (
    <Stack gap={4}>
      <Label>
        <Checkbox
          checked={photos === videos ? photos : 'indeterminate'}
          onCheckedChange={value => {
            setPhotos(value === true)
            setVideos(value === true)
          }}
        />
        全选照片和视频
      </Label>
      <Stack direction="row" gap={5} wrap>
        <Label>
          <Checkbox checked={photos} onCheckedChange={v => setPhotos(v === true)} />
          照片
        </Label>
        <Label>
          <Checkbox checked={videos} onCheckedChange={v => setVideos(v === true)} />
          视频
        </Label>
      </Stack>
    </Stack>
  )
}
