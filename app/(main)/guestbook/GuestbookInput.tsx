'use client'

import { useUser } from '@clerk/nextjs'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import Image from 'next/image'
import React from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import { useSnapshot } from 'valtio'

import {
  guestbookState,
  setReplyingTo,
} from '~/app/(main)/guestbook/guestbook.state'
import {
  EyeCloseIcon,
  EyeOpenIcon,
  TiltedSendIcon,
  UTurnLeftIcon,
  XSquareIcon,
} from '~/assets'
import { CommentMarkdown } from '~/components/CommentMarkdown'
import { useCopy, useEnglish } from '~/components/Language'
import { RichLink } from '~/components/links/RichLink'
import { LoadingSpinner } from '~/components/LoadingSpinner'
import { ElegantTooltip } from '~/components/ui/Tooltip'
import { type GuestbookDto } from '~/db/dto/guestbook.dto'
import { clsxm } from '~/lib/cn'
import { parseDisplayName } from '~/lib/string'

const MAX_MESSAGE_LENGTH = 600

interface User {
  id: string
  name: string
  email: string | null
  imageUrl: string | null
}

export function GuestbookInput() {
  const t = useCopy()
  const en = useEnglish()

  const { user } = useUser()
  const queryClient = useQueryClient()
  const reduceMotion = useReducedMotion()
  const { replyingTo } = useSnapshot(guestbookState)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const userListRef = React.useRef<HTMLDivElement>(null)
  const [message, setMessage] = React.useState('')
  const [isPreviewing, setIsPreviewing] = React.useState(false)
  const [showUserList, setShowUserList] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [cursorPosition, setCursorPosition] = React.useState(0)
  const [selectedIndex, setSelectedIndex] = React.useState(0)

  // 预加载用户列表，避免首次输入 @ 时的延迟
  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['guestbook-users'],
    queryFn: async () => {
      const res = await fetch('/api/guestbook/users')
      if (!res.ok) throw new Error('Failed to fetch users')
      return res.json()
    },
    // 始终启用，页面加载时就获取数据
    enabled: true,
    staleTime: 300000, // 5分钟缓存
    gcTime: 600000, // 10分钟缓存保留时间
  })

  const {
    mutate: signGuestbook,
    isPending: isLoading,
    isSuccess,
    reset,
    isError,
  } = useMutation({
    mutationKey: ['guestbook'],
    mutationFn: async () => {
      const res = await fetch('/api/guestbook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          parentId: replyingTo?.id ?? null,
        }),
      })
      if (!res.ok) throw new Error('Failed to post message')
      const data: GuestbookDto = await res.json()
      return data
    },
    onSuccess: (data) => {
      setMessage('')
      setIsPreviewing(false)
      setReplyingTo(null)
      queryClient.setQueryData<GuestbookDto[]>(
        ['guestbook'],
        (previous = []) => [
          data,
          ...previous.filter((item) => item.id !== data.id),
        ]
      )
    },
  })

  const onClickSend = () => {
    if (isLoading) {
      return
    }

    signGuestbook()
  }

  const filteredUsers = React.useMemo(() => {
    if (!searchQuery) return users

    const query = searchQuery.toLowerCase()
    return users.filter((u) => u.name.toLowerCase().includes(query))
  }, [users, searchQuery])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showUserList && filteredUsers.length > 0) {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setSelectedIndex((prev) =>
            prev < filteredUsers.length - 1 ? prev + 1 : 0
          )
          break
        case 'ArrowUp':
          e.preventDefault()
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : filteredUsers.length - 1
          )
          break
        case 'Enter':
          e.preventDefault()
          if (filteredUsers[selectedIndex]) {
            handleSelectUser(filteredUsers[selectedIndex])
          }
          break
        case 'Escape':
          e.preventDefault()
          setShowUserList(false)
          break
      }
    } else if (e.key === 'Enter' && e.metaKey) {
      e.preventDefault()
      onClickSend()
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    const newCursorPosition = e.target.selectionStart

    if (isSuccess) reset()
    setMessage(newValue)
    setCursorPosition(newCursorPosition)

    // 检查光标前的字符是否是 @
    const textBeforeCursor = newValue.slice(0, newCursorPosition)
    const lastAtIndex = textBeforeCursor.lastIndexOf('@')

    if (lastAtIndex !== -1 && lastAtIndex === newCursorPosition - 1) {
      setShowUserList(true)
      setSearchQuery('')
      setSelectedIndex(0)
    } else if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.slice(lastAtIndex + 1)
      const hasSpace = textAfterAt.includes(' ')

      if (!hasSpace) {
        setSearchQuery(textAfterAt)
        setShowUserList(true)
        setSelectedIndex(0)
      } else {
        setShowUserList(false)
      }
    } else {
      setShowUserList(false)
    }
  }

  const handleSelectUser = (selectedUser: User) => {
    const textBeforeCursor = message.slice(0, cursorPosition)
    const lastAtIndex = textBeforeCursor.lastIndexOf('@')

    if (lastAtIndex !== -1) {
      const textBeforeAt = message.slice(0, lastAtIndex)
      const textAfterCursor = message.slice(cursorPosition)
      const newMessage = `${textBeforeAt}@${selectedUser.name} ${textAfterCursor}`

      setMessage(newMessage)
      setShowUserList(false)

      // 设置光标位置到用户名后
      setTimeout(() => {
        if (textareaRef.current) {
          const newCursorPos = lastAtIndex + selectedUser.name.length + 2
          textareaRef.current.setSelectionRange(newCursorPos, newCursorPos)
          textareaRef.current.focus()
        }
      }, 0)
    }
  }

  // Auto-focus and scroll when entering reply mode
  React.useEffect(() => {
    if (replyingTo && textareaRef.current) {
      textareaRef.current.focus({ preventScroll: true })
      textareaRef.current.scrollIntoView({
        behavior: 'auto',
        block: 'center',
      })
    }
  }, [replyingTo])

  // 确保选中的项目在可视区域内
  React.useEffect(() => {
    if (userListRef.current && showUserList) {
      const container = userListRef.current
      const selectedButton = container.children[selectedIndex] as HTMLElement
      if (selectedButton) {
        const containerHeight = container.offsetHeight
        const buttonTop = selectedButton.offsetTop
        const buttonHeight = selectedButton.offsetHeight

        if (buttonTop < container.scrollTop) {
          container.scrollTop = buttonTop
        } else if (
          buttonTop + buttonHeight >
          container.scrollTop + containerHeight
        ) {
          container.scrollTop = buttonTop + buttonHeight - containerHeight
        }
      }
    }
  }, [selectedIndex, showUserList])

  if (!user) {
    return <div className="os-panel h-24 motion-safe:animate-pulse" />
  }

  return (
    <div
      className={clsxm(
        'relative flex w-full gap-2 transition-opacity sm:gap-3',
        isLoading && 'pointer-events-none opacity-50'
      )}
    >
      <div className="h-8 w-8 shrink-0 sm:h-10 sm:w-10">
        <Image
          src={user.imageUrl}
          alt=""
          width={40}
          height={40}
          className="h-8 w-8 select-none rounded-full shadow-sm ring-1 ring-[var(--rim)] sm:h-10 sm:w-10"
          unoptimized
        />
      </div>

      <div className="min-w-0 flex-1">
        <AnimatePresence>
          {replyingTo && (
            <m.div
              transition={reduceMotion ? { duration: 0 } : undefined}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-2 flex items-center gap-2 overflow-hidden rounded-md bg-[var(--tint)] px-2 py-1 text-xs text-[color:var(--link)]"
            >
              <UTurnLeftIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {t('回复')}{' '}
                <b>{parseDisplayName(replyingTo.userInfo || {}, en)}</b>
              </span>
              <button
                type="button"
                onClick={() => setReplyingTo(null)}
                aria-label={t('取消回复')}
                className="ml-auto shrink-0 rounded-md p-1 hover:bg-[var(--hover)]"
              >
                <XSquareIcon className="h-3.5 w-3.5" />
              </button>
            </m.div>
          )}
        </AnimatePresence>
        <div className="relative">
          {isPreviewing ? (
            <div
              className="os-field comment__message min-h-20 px-3 py-2 text-sm text-[color:var(--ink)]"
              key="preview"
            >
              <CommentMarkdown>{message}</CommentMarkdown>
            </div>
          ) : (
            <TextareaAutosize
              ref={textareaRef}
              aria-label={t('留言内容')}
              className="os-field block min-h-20 w-full resize-none px-3 py-2 text-sm leading-6"
              value={message}
              onChange={handleInputChange}
              placeholder={
                isLoading
                  ? t('正在发送中...')
                  : replyingTo
                    ? `${en ? 'Reply to' : t('回复')} ${parseDisplayName(replyingTo.userInfo || {}, en)}...`
                    : t('写下你的留言…')
              }
              onKeyDown={handleKeyDown}
              maxRows={8}
              disabled={isLoading}
            />
          )}

          {/* 用户列表 */}
          <AnimatePresence>
            {showUserList && filteredUsers.length > 0 && (
              <m.div
                ref={userListRef}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="os-popup absolute left-0 top-full z-50 mt-1 max-h-48 w-full overflow-y-auto p-1 sm:w-64"
              >
                {filteredUsers.map((u, index) => (
                  <button
                    key={u.id}
                    className={clsxm(
                      'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                      index === selectedIndex &&
                        'bg-[var(--tint)] text-[color:var(--link)]'
                    )}
                    onClick={() => handleSelectUser(u)}
                    onMouseEnter={() => setSelectedIndex(index)}
                  >
                    {u.imageUrl && (
                      <Image
                        src={u.imageUrl}
                        alt=""
                        width={24}
                        height={24}
                        className="h-6 w-6 shrink-0 rounded-full"
                        unoptimized
                      />
                    )}
                    <span className="truncate">{u.name}</span>
                  </button>
                ))}
              </m.div>
            )}
          </AnimatePresence>
        </div>

        {isError && (
          <p role="alert" className="mt-2 text-xs text-[color:var(--red)]">
            {t('留言发送失败，请稍后重试。')}
          </p>
        )}
        <footer className="mt-2 flex min-h-8 w-full flex-wrap items-center gap-2">
          <span
            className={clsxm(
              'select-none text-xs leading-5 text-[color:var(--muted)] transition-opacity',
              message.length > 0 || isSuccess ? 'opacity-100' : 'invisible'
            )}
          >
            {isSuccess && !message ? (
              <m.span
                role="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {t('留言已发送')}
              </m.span>
            ) : isLoading ? (
              <span className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                {t('正在发送留言...')}
              </span>
            ) : (
              <>
                {en ? 'Supports' : '支持'} <b>Markdown</b> {en ? 'and' : '与'}{' '}
                <RichLink
                  favicon={false}
                  href={`https://docs.github.com/${en ? 'en' : 'zh'}/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax`}
                  className="font-semibold text-[color:var(--link)] hover:underline"
                >
                  GFM
                </RichLink>
                {t(' · 输入 @ 提及用户')}
              </>
            )}
          </span>
          <AnimatePresence>
            {message.length > 0 && (
              <m.aside
                key="send-button-wrapper"
                initial={{ opacity: 0, scale: 0.98, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 4 }}
                className="ml-auto flex select-none items-center gap-2"
              >
                <span
                  className={clsxm(
                    'font-mono text-xs tabular-nums',
                    message.length > MAX_MESSAGE_LENGTH
                      ? 'text-[color:var(--red)]'
                      : 'text-[color:var(--muted)]'
                  )}
                >
                  {message.length}/{MAX_MESSAGE_LENGTH}
                </span>

                <ElegantTooltip
                  content={isPreviewing ? t('关闭预览') : t('预览一下')}
                >
                  <button
                    aria-label={isPreviewing ? t('关闭预览') : t('预览一下')}
                    className="icon-link inline-flex h-8 w-9 items-center justify-center"
                    type="button"
                    disabled={isLoading}
                    onClick={() => setIsPreviewing((prev) => !prev)}
                  >
                    {isPreviewing ? (
                      <EyeCloseIcon className="h-[18px] w-[18px]" />
                    ) : (
                      <EyeOpenIcon className="h-[18px] w-[18px]" />
                    )}
                  </button>
                </ElegantTooltip>

                <ElegantTooltip
                  content={isLoading ? t('正在发送...') : t('发送')}
                >
                  <button
                    aria-label={t('发送留言')}
                    className="os-button os-primary inline-flex h-8 w-10 items-center justify-center"
                    type="button"
                    disabled={isLoading}
                    onClick={onClickSend}
                  >
                    {isLoading ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <TiltedSendIcon className="h-[18px] w-[18px]" />
                    )}
                  </button>
                </ElegantTooltip>
              </m.aside>
            )}
          </AnimatePresence>
        </footer>
      </div>
    </div>
  )
}
