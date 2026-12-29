'use client'

import { memo } from 'react'
import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert, X } from 'lucide-react'
import { Toaster as Base, type ToasterProps } from 'sonner'
import { cn } from '../../lib/utils.js'

export { toast, type ToasterProps } from 'sonner'

export const Toaster = /* @__PURE__ */ memo(function Toaster({ className, toastOptions, icons, ...props }: ToasterProps) {
  return (
    <Base
      className={cn('zx-toaster', className)}
      containerAriaLabel="通知"
      toastOptions={{ closeButtonAriaLabel: '关闭', ...toastOptions }}
      icons={{
        success: <CircleCheck size={18} aria-hidden />,
        error: <CircleAlert size={18} aria-hidden />,
        info: <Info size={18} aria-hidden />,
        warning: <TriangleAlert size={18} aria-hidden />,
        loading: <LoaderCircle size={18} className="zx-spinner" aria-hidden />,
        close: <X size={14} aria-hidden />,
        ...icons,
      }}
      {...props}
    />
  )
})
