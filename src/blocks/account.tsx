'use client'

import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { MapPin } from 'lucide-react'
import { Button } from '../components/ui/button.js'
import { Checkbox } from '../components/ui/checkbox.js'
import { Input } from '../components/ui/input.js'
import { PasswordInput } from '../components/ui/password-input.js'
import { Label } from '../components/ui/label.js'
import { AuthLayout } from '../layouts/pages.js'

export type AccountRequest =
  | { mode: 'login'; email: string; password: string; remember: boolean }
  | { mode: 'register'; email: string; password: string; name: string }
  | { mode: 'reset'; email: string }

export type AccountMode = AccountRequest['mode']
export type AccountBlockProps = {
  brand: ReactNode
  cover: string
  coverAlt?: string
  caption?: string
  defaultMode?: AccountMode
  onModeChange?: (mode: AccountMode) => void
  /** Omit to validate locally. Return a visible result or navigate on success. */
  onSubmit?: (request: AccountRequest) => void | { message: string; error?: boolean } |
    Promise<void | { message: string; error?: boolean }>
}

const headings = { login: '欢迎回来', register: '注册', reset: '重设密码' }
const actions = { login: '登录', register: '创建账号', reset: '发送重置链接' }
type Field = 'name' | 'email' | 'password' | 'confirm'
type Errors = Partial<Record<Field, string>>

function validate(form: HTMLFormElement, mode: AccountMode) {
  const field = (name: Field) => form.elements.namedItem(name) as HTMLInputElement
  const email = field('email').value.trim()
  const password = field('password').value
  const name = field('name').value.trim()
  const errors: Errors = {}
  if (mode === 'register' && !name) errors.name = '请输入昵称'
  if (!email) errors.email = '请输入邮箱地址'
  else if (field('email').validity.typeMismatch) errors.email = '请检查邮箱地址，例如 name@example.com'
  if (mode !== 'reset' && !password) errors.password = '请输入密码'
  if (mode === 'register') {
    if (password.length < 8) errors.password = '密码至少需要 8 个字符'
    if (!field('confirm').value) errors.confirm = '请再次输入密码'
    else if (field('confirm').value !== password) errors.confirm = '两次输入的密码不一致'
  }
  const request: AccountRequest = mode === 'reset' ? { mode, email }
    : mode === 'register' ? { mode, email, password, name }
    : { mode, email, password, remember: new FormData(form).has('remember') }
  return { errors, request }
}

export function AccountBlock({
  brand, cover, coverAlt = '', caption, defaultMode = 'login', onModeChange, onSubmit,
}: AccountBlockProps) {
  const id = useId()
  const form = useRef<HTMLFormElement>(null)
  const [mode, setMode] = useState(defaultMode)
  const [visible, setVisible] = useState({ password: false, confirm: false })
  const [errors, setErrors] = useState<Errors>({})
  const [result, setResult] = useState<{ message: string; error?: boolean }>()
  const [pending, setPending] = useState(false)
  const login = mode === 'login'
  const register = mode === 'register'
  const reset = mode === 'reset'

  function switchTo(next: AccountMode) {
    setErrors({})
    setResult(undefined)
    setVisible({ password: false, confirm: false })
    setMode(next)
    onModeChange?.(next)
    // Leave the address in place, but never carry credentials across forms.
    requestAnimationFrame(() => {
      form.current?.querySelector<HTMLInputElement>(next === 'register' ? '[name="name"]' : '[name="email"]')?.focus()
    })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const { request, errors } = validate(event.currentTarget, mode)
    setErrors(errors)
    const first = Object.keys(errors)[0]
    if (first) {
      setResult(undefined)
      requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus())
      return
    }

    if (!onSubmit) {
      setResult({ message: reset ? '邮箱格式正确，演示不会发送邮件。' : '校验通过，未发送任何信息。' })
      form.current?.reset()
      setVisible({ password: false, confirm: false })
      return
    }

    setPending(true)
    setResult(undefined)
    try {
      setResult((await onSubmit(request)) || undefined)
    } catch {
      setResult({ message: '提交失败，请稍后重试。', error: true })
    } finally {
      setPending(false)
    }
  }

  function field(name: Field, label: string, placeholder: string, show = true) {
    const password = name === 'password' || name === 'confirm'
    const errorId = id + name + '-error'
    const input = {
      id: id + name, name, placeholder, required: show, disabled: !show || pending,
      'aria-invalid': !!errors[name],
      'aria-describedby': errors[name] ? errorId : undefined,
      onChange() {
        if (result) setResult(undefined)
        if (errors[name] || (name === 'password' && errors.confirm)) {
          setErrors({ ...errors, [name]: undefined, ...(name === 'password' && { confirm: undefined }) })
        }
      },
    }
    return (
      <div className="zx-account-row" data-open={show} inert={!show}>
        <div>
          <div className="zx-account-label">
            <Label htmlFor={id + name}>{label}</Label>
            {login && name === 'password' && (
              <Button variant="link" size="sm" disabled={pending} onClick={() => switchTo('reset')}>
                忘记密码？
              </Button>
            )}
          </div>
          <div className="zx-account-entry">
            {password ? (
              <PasswordInput {...input} size="lg" key={mode}
                minLength={register ? 8 : undefined} autoComplete={register ? 'new-password' : 'current-password'}
                showLabel={'显示' + label} hideLabel={'隐藏' + label} visible={visible[name]}
                onVisibleChange={next => setVisible(current => ({ ...current, [name]: next }))} />
            ) : (
              <Input {...input} size="lg" type={name === 'email' ? 'email' : 'text'}
                maxLength={name === 'name' ? 40 : undefined} autoComplete={name === 'name' ? 'nickname' : 'email'} />
            )}
          </div>
          {errors[name] && <span className="zx-account-error" id={errorId}>{errors[name]}</span>}
        </div>
      </div>
    )
  }

  return (
    <AuthLayout
      className="zx-account"
      title={<span key={mode}>{headings[mode]}</span>}
      cover={
        <figure className="zx-account-photo">
          <img src={cover} alt={coverAlt} />
          <span className="zx-layout-brand">{brand}</span>
          {caption && <figcaption><MapPin size={16} aria-hidden />{caption}</figcaption>}
        </figure>
      }
      footer={
        <div key={mode} className="zx-account-other">
          {login ? '还没有账号？' : register ? '已有账号？' : null}
          <Button variant="link" disabled={pending} onClick={() => switchTo(login ? 'register' : 'login')}>
            {login ? '创建账号' : '返回登录'}
          </Button>
        </div>
      }
    >
      <form ref={form} noValidate method="post" onSubmit={submit} aria-label={headings[mode]}>
        {field('name', '昵称', '你的昵称', register)}
        {field('email', '邮箱', 'name@example.com')}
        {field('password', '密码', register ? '至少 8 个字符' : '输入密码', !reset)}
        {field('confirm', '确认密码', '再次输入密码', register)}
        <div className="zx-account-row" data-open={login} inert={!login}>
          <div>
            <Label>
              <Checkbox name="remember" disabled={!login || pending} />
              保持登录
            </Label>
          </div>
        </div>
        <Button type="submit" size="lg" loading={pending}>
          <span key={mode}>{reset && !onSubmit ? '验证邮箱' : actions[mode]}</span>
        </Button>
        <div role="status" className="zx-account-status" data-error={result?.error}>
          {result?.message ?? (!onSubmit && '演示页面，请勿输入真实密码。')}
        </div>
      </form>
    </AuthLayout>
  )
}
