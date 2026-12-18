'use client'

import 'dayjs/locale/zh-cn'

import { useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import Image from 'next/image'
import React from 'react'

import { UTurnLeftIcon } from '~/assets'
import { useClerkSignedIn } from '~/components/clerk/clerk-store'
import { CommentMarkdown } from '~/components/CommentMarkdown'
import { ElegantTooltip } from '~/components/ui/Tooltip'
import { type GuestbookDto } from '~/db/dto/guestbook.dto'
import { clsxm } from '~/lib/cn'
import { parseDisplayName } from '~/lib/string'

import { setReplyingTo } from './guestbook.state'

dayjs.extend(relativeTime)

// -- Thread grouping utilities --

type MessageThread = {
  root: GuestbookDto
  replies: GuestbookDto[]
}

function groupMessagesIntoThreads(messages: GuestbookDto[]): MessageThread[] {
  const byId = new Map<string, GuestbookDto>()
  for (const msg of messages) {
    byId.set(msg.id, msg)
  }

  // Walk up parentId chain to find the root ancestor
  function findRoot(msg: GuestbookDto): GuestbookDto {
    let current = msg
    const visited = new Set<string>()
    while (
      current.parentId &&
      byId.has(current.parentId) &&
      !visited.has(current.parentId)
    ) {
      visited.add(current.id)
      current = byId.get(current.parentId)!
    }
    return current
  }

  const roots = new Map<string, GuestbookDto>()
  const replyMap = new Map<string, GuestbookDto[]>()

  for (const msg of messages) {
    const root = findRoot(msg)
    if (!roots.has(root.id)) {
      roots.set(root.id, root)
      replyMap.set(root.id, [])
    }
    if (root.id !== msg.id) {
      replyMap.get(root.id)?.push(msg)
    }
  }

  const threads: MessageThread[] = []
  for (const [rootId, root] of roots) {
    const replies = replyMap.get(rootId) ?? []
    replies.sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    threads.push({ root, replies })
  }

  // Sort threads descending by root createdAt (newest at top)
  threads.sort(
    (a, b) =>
      new Date(b.root.createdAt).getTime() -
      new Date(a.root.createdAt).getTime()
  )

  return threads
}

// -- Components --

function Message({
  message,
  showConnector,
  avatarFallbackIndex,
  onReply,
}: {
  message: GuestbookDto
  showConnector: boolean
  avatarFallbackIndex: number
  onReply: (message: GuestbookDto) => void
}) {
  const [highlighted, setHighlighted] = React.useState(false)
  const signedIn = useClerkSignedIn()

  return (
    <div id={message.id} className="relative">
      {showConnector && (
        <span
          className="absolute bottom-0 left-4 top-12 w-px bg-[var(--rim)] sm:left-5 sm:top-14"
          aria-hidden="true"
        />
      )}
      <div
        className={clsxm(
          '-mx-2 flex items-start gap-3 rounded-lg px-2 py-3 transition-colors duration-300 sm:py-2.5',
          highlighted && 'bg-[var(--tint)]'
        )}
      >
        <Image
          src={
            message.userInfo?.imageUrl ??
            `/avatars/avatar_${(avatarFallbackIndex % 8) + 1}.png`
          }
          alt=""
          width={40}
          height={40}
          className="h-8 w-8 shrink-0 rounded-full bg-[var(--console)] shadow-sm ring-1 ring-[var(--rim)] sm:h-10 sm:w-10"
          unoptimized
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 [overflow-wrap:anywhere]">
            <b className="text-sm font-semibold text-[color:var(--ink)]">
              {parseDisplayName(message.userInfo || {})}
            </b>
            {message.parentId && message.parentUserInfo && (
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById(message.parentId)
                  if (el) {
                    el.scrollIntoView({ behavior: 'auto', block: 'center' })
                    el.dispatchEvent(new CustomEvent('guestbook:highlight'))
                  }
                }}
                className="inline-flex items-center gap-1 rounded-md px-1.5 text-xs text-[color:var(--link)] transition-colors hover:bg-[var(--tint)]"
              >
                <UTurnLeftIcon className="h-3 w-3 shrink-0" />
                回复了 {parseDisplayName(message.parentUserInfo)}
              </button>
            )}
            <time
              dateTime={new Date(message.createdAt).toISOString()}
              suppressHydrationWarning
              className="select-none text-xs text-[color:var(--muted)]"
            >
              {dayjs(message.createdAt).locale('zh-cn').fromNow()}
            </time>
            {signedIn && (
              <ElegantTooltip content="回复">
                <button
                  type="button"
                  onClick={() => onReply(message)}
                  aria-label="回复"
                  className="icon-link -my-1 ml-auto rounded-md p-2.5 text-[color:var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[color:var(--link)]"
                >
                  <UTurnLeftIcon className="h-4 w-4" />
                </button>
              </ElegantTooltip>
            )}
          </div>
          <div className="comment__message mt-2 text-sm text-[color:var(--ink)]">
            <CommentMarkdown>{message.message}</CommentMarkdown>
          </div>
        </div>
      </div>
      <HighlightListener
        id={message.id}
        onHighlight={() => {
          setHighlighted(true)
          setTimeout(() => setHighlighted(false), 1500)
        }}
      />
    </div>
  )
}

function HighlightListener({
  id,
  onHighlight,
}: {
  id: string
  onHighlight: () => void
}) {
  React.useEffect(() => {
    const el = document.getElementById(id)
    if (!el) return

    const handler = () => onHighlight()
    el.addEventListener('guestbook:highlight', handler)
    return () => el.removeEventListener('guestbook:highlight', handler)
  }, [id, onHighlight])

  return null
}

const MessageBlock = React.memo(Message)

function ThreadGroup({
  thread,
  threadIndex,
  onReply,
}: {
  thread: MessageThread
  threadIndex: number
  onReply: (message: GuestbookDto) => void
}) {
  const allMessages = [thread.root, ...thread.replies]

  return (
    <li className="py-4 sm:py-5">
      {allMessages.map((msg, idx) => (
        <MessageBlock
          key={msg.id}
          message={msg}
          showConnector={idx < allMessages.length - 1}
          avatarFallbackIndex={threadIndex + idx}
          onReply={onReply}
        />
      ))}
    </li>
  )
}

const ThreadGroupBlock = React.memo(ThreadGroup)

export function GuestbookFeeds(props: { messages?: GuestbookDto[] }) {
  const { data: feed, isError } = useQuery({
    queryKey: ['guestbook'],
    queryFn: async () => {
      const res = await fetch('/api/guestbook')
      if (!res.ok) throw new Error('Failed to fetch guestbook')
      const data = await res.json()
      return data as GuestbookDto[]
    },
    refetchInterval: 30000,
    initialData: props.messages ?? [],
  })
  const threads = React.useMemo(() => groupMessagesIntoThreads(feed), [feed])

  const handleReply = React.useCallback((message: GuestbookDto) => {
    setReplyingTo(message)
  }, [])

  return (
    <div className="relative">
      {isError && (
        <p
          role="alert"
          className="px-4 pt-3 text-sm text-[color:var(--red)] sm:px-6"
        >
          留言加载失败，请稍后重试。
        </p>
      )}
      {!isError && !feed.length && (
        <p className="px-5 py-8 text-center text-sm text-[var(--muted)]">
          还没有留言
        </p>
      )}
      <ul role="list" className="divide-y divide-[var(--line)] px-5 sm:px-8">
        {threads.map((thread, idx) => (
          <ThreadGroupBlock
            key={thread.root.id}
            thread={thread}
            threadIndex={idx}
            onReply={handleReply}
          />
        ))}
      </ul>
    </div>
  )
}
