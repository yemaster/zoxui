'use client'

import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react'
import {
  Archive, ArchiveRestore, ChevronLeft, Download, FilePenLine, Inbox, Mail, MailOpen,
  Paperclip, Reply, Star, UserRound,
} from 'lucide-react'
import { DrawerLayout } from '../layouts/drawer-layout.js'
import { Motion, Text } from '../components/foundations/index.js'
import { animatePage } from '../components/foundations/use-page-transition.js'
import { useContentTransition } from '../components/foundations/use-content-transition.js'
import { Button } from '../components/ui/button.js'
import { Empty } from '../components/ui/empty.js'
import { SearchInput } from '../components/ui/search-input.js'
import { Textarea } from '../components/ui/textarea.js'
import { Toolbar, ToolbarButton } from '../components/ui/toolbar.js'

export type InboxMessage = {
  id: string
  sender: string
  email: string
  /** Localized timestamp, e.g. 09:35 or 昨天. */
  time: string
  subject: string
  body: string
  unread?: boolean
  starred?: boolean
  archived?: boolean
  draft?: string
  attachment?: { name: string; url: string; image?: boolean }
}

export type MailInboxProps = {
  brand?: ReactNode
  account?: string
  messages: readonly InboxMessage[]
  /** Called with the next message after a flag change or a draft edit. */
  onMessageChange?: (message: InboxMessage) => void
}

const folders = [
  { label: '收件箱', icon: Inbox, matches: (m: InboxMessage) => !m.archived },
  { label: '星标邮件', icon: Star, matches: (m: InboxMessage) => m.starred },
  { label: '未读邮件', icon: Mail, matches: (m: InboxMessage) => m.unread && !m.archived },
  { label: '草稿', icon: FilePenLine, matches: (m: InboxMessage) => !!m.draft?.trim() },
  { label: '归档', icon: Archive, matches: (m: InboxMessage) => m.archived },
]

type Changes = Partial<Pick<InboxMessage, 'unread' | 'archived' | 'starred' | 'draft'>>

// Search bodies only on demand and never retain removed messages via the index.
function createMailIndex() {
  const text = new WeakMap<InboxMessage, string>()
  return (message: InboxMessage, term: string) => {
    let value = text.get(message)
    if (value === undefined) {
      value = [message.sender, message.email, message.subject, message.body].join('\n').toLowerCase()
      text.set(message, value)
    }
    return value.includes(term)
  }
}

const MailRow = memo(function MailRow({ message, focusRef, open }: {
  message: InboxMessage
  focusRef?: Ref<HTMLButtonElement>
  open: (message: InboxMessage) => void
}) {
  return (
    <button type="button" className="zx-record zx-mail-row" ref={focusRef}
      aria-current={focusRef ? 'true' : undefined} data-unread={!!message.unread}
      onClick={() => open(message)}>
      <strong>{message.unread && <span className="zx-mail-status">未读 </span>}{message.sender}</strong>
      <span className="zx-mail-time">
        {message.starred && <Star size={13} fill="currentColor" aria-label="星标" />}
        {message.attachment && <Paperclip size={13} aria-label="有附件" />}
        {message.time}
      </span>
      <span>{message.subject}</span>
      <span>{message.draft ? '草稿 · ' + message.draft.slice(0, 100) : message.body.slice(0, 100)}</span>
    </button>
  )
})

// Typing is local to the editor. Commit once on blur or when leaving the editor.
function ReplyDraft({ message, save, close }: {
  message: InboxMessage
  save: (text: string) => void
  close: (text: string) => void
}) {
  const [text, setText] = useState(message.draft ?? '')
  const saved = useRef(text)
  function commit() {
    if (text === saved.current) return
    saved.current = text
    save(text)
  }
  return (
    <Motion effect="fade" duration="fast" className="zx-mail-reply" onBlur={commit}
      onFocus={event => event.currentTarget.scrollIntoView({ block: 'nearest' })}
      onKeyDown={event => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.stopPropagation()
          commit()
          close(text)
        }
      }}>
      <Textarea autoFocus aria-label="回复草稿" rows={4} placeholder={'回复 ' + message.sender}
        value={text} onChange={event => setText(event.target.value)} />
      <Button size="sm" onClick={() => { commit(); close(text) }}>{text.trim() ? '保留草稿' : '取消'}</Button>
    </Motion>
  )
}

const batch = 50

export function MailInbox({ brand = '邮件', messages, account, onMessageChange }: MailInboxProps) {
  const [folder, setFolder] = useState(0)
  const [limit, setLimit] = useState(batch)
  const [matches] = useState(createMailIndex)
  const [query, setQuery] = useState('')
  const [selected, select] = useState('')
  const [reading, setReading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [updates, setUpdates] = useState<Record<string, Changes>>()
  const list = useContentTransition(folder)
  const input = useRef<HTMLInputElement>(null)
  const selectedRow = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const replyButton = useRef<HTMLButtonElement>(null)
  // Only the single-pane layout travels from the selected row. Desktop keeps
  // the list visible and changes the message body in place.
  const origin = useRef<HTMLButtonElement>(null)
  const flight = useRef<Animation>(null)
  useLayoutEffect(() => {
    const row = selectedRow.current
    const button = back.current
    const sameRow = row === origin.current
    if (!sameRow) flight.current?.cancel()
    if (row && (reading || (sameRow && flight.current)) && button?.offsetWidth) {
      const animation = animatePage(button.parentElement!, row, !reading, flight.current)
      if (animation) animation.onfinish = reading ? null : () => animation.cancel()
      flight.current = animation
    } else flight.current?.cancel()
    origin.current = row
  }, [reading])
  useLayoutEffect(() => () => flight.current?.cancel(), [])
  const active = folders[folder]
  const term = query.trim().toLowerCase()
  const editingDraft = editing && folder === 3 ? selected : null
  const readPage = useMemo(() => {
    // Keep one matching row ahead. Loading more resumes at the next unexamined message.
    const found: InboxMessage[] = []
    let cursor = 0
    return (limit: number) => {
      while (cursor < messages.length && found.length <= limit) {
        const original = messages[cursor++]
        const patch = updates?.[original.id]
        const message = patch ? { ...original, ...patch } : original
        if (!active.matches(message) && editingDraft !== message.id) continue
        if (term && !matches(original, term)) continue
        found.push(message)
      }
      return { visible: found.slice(0, limit), more: found.length > limit }
    }
  }, [messages, updates, active, editingDraft, term, matches])
  const { visible, more } = useMemo(() => readPage(limit), [readPage, limit])
  const current = selected ? visible.find(m => m.id === selected) ?? visible[0] : visible[0]

  const showList = useCallback(() => {
    setReading(false)
    setEditing(false)
    if (back.current?.offsetWidth) {
      const source = selectedRow.current
      requestAnimationFrame(() => {
        const target = selectedRow.current ?? input.current
        target?.focus({ preventScroll: target === source })
      })
    }
  }, [])

  const change = useCallback((message: InboxMessage, patch: Changes) => {
    setUpdates(previous => ({ ...previous, [message.id]: { ...previous?.[message.id], ...patch } }))
    const updated = { ...message, ...patch }
    if (!active.matches(updated) && !('draft' in patch)) showList()
    onMessageChange?.(updated)
  }, [active, onMessageChange, showList])

  const search = useCallback((value: string) => {
    setLimit(batch)
    setQuery(value)
    select('')
    setReading(false)
    setEditing(false)
    if (list.current) list.current.scrollTop = 0
  }, [])

  const items = useMemo(() => folders.map(({ label, icon: Icon }, i) => ({
    label, icon: <Icon aria-hidden />, active: i === folder,
    onClick: () => { setFolder(i); search('') },
  })), [folder, search])

  const open = useCallback((message: InboxMessage) => {
    select(message.id)
    setReading(true)
    setEditing(folder === 3)
    if (message.unread && folder !== 2) change(message, { unread: false })
    if (folder !== 3) requestAnimationFrame(() => back.current?.focus({ preventScroll: true }))
  }, [change, folder])

  function reply() {
    if (!current) return
    select(current.id)
    setReading(true)
    setEditing(!editing)
  }

  return (
    <DrawerLayout
      className="zx-inbox"
      data-reading={reading}
      brand={brand}
      title={active.label}
      items={items}
      sidebarFooter={account && <div className="zx-mail-account"><UserRound size={16} aria-hidden />{account}</div>}
      actions={current && (
        <Toolbar className="zx-mail-tools" aria-label="邮件操作">
          <ToolbarButton aria-label="星标" title={current.starred ? '取消星标' : '添加星标'}
            className="zx-mail-star" aria-pressed={!!current.starred}
            onClick={() => change(current, { starred: !current.starred })}>
            <Star aria-hidden fill={current.starred ? 'currentColor' : 'none'} />
          </ToolbarButton>
          <ToolbarButton aria-label={current.unread ? '标为已读' : '标为未读'} title={current.unread ? '标为已读' : '标为未读'}
            onClick={() => change(current, { unread: !current.unread })}>
            {current.unread ? <MailOpen aria-hidden /> : <Mail aria-hidden />}
          </ToolbarButton>
          <ToolbarButton className="zx-mail-archive" aria-label={current.archived ? '移回收件箱' : '归档'}
            title={current.archived ? '移回收件箱' : '归档'} onClick={() => change(current, { archived: !current.archived })}>
            {current.archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
          </ToolbarButton>
          <ToolbarButton aria-label="回复" title="编辑回复" aria-pressed={editing}
            onClick={reply}>
            <Reply aria-hidden />
          </ToolbarButton>
        </Toolbar>
      )}
    >
      <section className="zx-mail-column" aria-label="邮件列表">
        <div className="zx-mail-find">
          <SearchInput ref={input} className="zx-mail-search" aria-label="搜索邮件" placeholder="搜索邮件"
            value={query} onChange={event => search(event.target.value)} />
        </div>
        <div ref={list} className="zx-mail-list">
          {visible.map(message => (
            <MailRow key={message.id} message={message} open={open}
              focusRef={message.id === current?.id ? selectedRow : undefined} />
          ))}
          {more && <Button variant="link" onClick={() => setLimit(limit + batch)}>加载更多</Button>}
          {!visible.length && (
            <Empty role="status" title={term ? '没有匹配的邮件' : '暂无邮件'}>
              {term && <Button variant="link" onClick={() => { search(''); input.current?.focus() }}>清除搜索</Button>}
            </Empty>
          )}
        </div>
      </section>
      <section className="zx-mail-pane" aria-label="邮件正文" onKeyDown={event => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          if (editing) setEditing(false)
          else showList()
        }
      }}>
        <Button ref={back} className="zx-mail-back" variant="link" onClick={showList}>
          <ChevronLeft aria-hidden />返回列表
        </Button>
        {current ? (
          <div key={current.id} className="zx-mail-detail">
            <Text as="h2" size="xl" weight="medium">{current.subject}</Text>
            <div className="zx-mail-meta">
              <Text as="strong" size="sm">{current.sender}</Text>
              <Text tone="muted" size="sm">{current.email}</Text>
              <Text tone="muted" size="xs">{current.time}</Text>
            </div>
            <Text as="p">{current.body}</Text>
            {current.attachment && (
              <a className="zx-mail-file" href={current.attachment.url} download={current.attachment.name}>
                {current.attachment.image && <img src={current.attachment.url} loading="lazy" decoding="async" alt="" />}
                <span><Paperclip size={15} aria-hidden />{current.attachment.name}<Download size={16} aria-hidden /></span>
              </a>
            )}
            {editing ? (
              <ReplyDraft message={current} save={draft => change(current, { draft })} close={draft => {
                if (folder === 3 && !draft.trim()) showList()
                else {
                  setEditing(false)
                  requestAnimationFrame(() => replyButton.current?.focus({ preventScroll: true }))
                }
              }} />
            ) : (
              <div>
                <Button ref={replyButton} variant="secondary" size="sm" onClick={reply}>
                  <Reply aria-hidden />{current.draft ? '继续编辑草稿' : '回复'}
                </Button>
              </div>
            )}
          </div>
        ) : <Empty className="zx-mail-empty" icon={<Inbox />} title="没有选中的邮件" />}
      </section>
    </DrawerLayout>
  )
}
