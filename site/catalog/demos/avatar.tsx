import { useEffect, useRef, useState } from 'react'
import { UserRound } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage, Button, Stack } from 'zoxui'

export default function AvatarDemo() {
  const fileInput = useRef<HTMLInputElement>(null)
  const [src, setSrc] = useState('')

  useEffect(() => () => {
    if (src) URL.revokeObjectURL(src)
  }, [src])

  return (
    <Stack direction="row" align="center">
      <Avatar size="lg">
        {src && <AvatarImage src={src} alt="头像预览" />}
        <AvatarFallback><UserRound aria-label="默认头像" /></AvatarFallback>
      </Avatar>
      <input
        hidden
        type="file"
        accept="image/*"
        ref={fileInput}
        onChange={event => {
          const image = event.target.files?.[0]
          if (image) setSrc(URL.createObjectURL(image))
        }}
      />
      <Button variant="secondary" onClick={() => fileInput.current?.click()}>
        选择照片
      </Button>
    </Stack>
  )
}
