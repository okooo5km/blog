'use client'

import 'dayjs/locale/zh-cn'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import dynamic from 'next/dynamic'
import React from 'react'
import TextareaAutosize from 'react-textarea-autosize'

import { usePostComments } from '~/app/(main)/blog/PostComments'
import {
  EyeCloseIcon,
  EyeOpenIcon,
  TiltedSendIcon,
  UserArrowLeftIcon,
  UTurnLeftIcon,
  XSquareIcon,
} from '~/assets'
import { useClerkSignedIn } from '~/components/clerk/clerk-store'
import { ClerkIsland } from '~/components/clerk/ClerkIsland'
import { CommentAvatar } from '~/components/CommentAvatar'
import { CommentMarkdown } from '~/components/CommentMarkdown'
import { useCopy, useEnglish } from '~/components/Language'
import { RichLink } from '~/components/links/RichLink'
import { ElegantTooltip } from '~/components/ui/Tooltip'
import type {
  CommentDto,
  PostIDLessCommentDto as Comment,
} from '~/db/dto/comment.dto'
import { clsxm } from '~/lib/cn'
import { parseDisplayName } from '~/lib/string'

dayjs.extend(relativeTime)
const MAX_COMMENT_LENGTH = 999
const AutoOpenSignIn = dynamic(
  () => import('~/app/(main)/HeaderUserInfo').then((m) => m.AutoOpenSignIn),
  { ssr: false }
)

function SignIn() {
  const t = useCopy()

  const [request, setRequest] = React.useState(0)
  return (
    <>
      <button
        type="button"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-[var(--link)] hover:underline"
        onClick={() => setRequest((n) => n + 1)}
      >
        <UserArrowLeftIcon className="h-5 w-5" />
        {t('登录后参与讨论')}
      </button>
      {request > 0 && (
        <ClerkIsland>
          <AutoOpenSignIn key={request} hash="#comments" />
        </ClerkIsland>
      )}
    </>
  )
}

function reveal(target: HTMLElement) {
  target.scrollIntoView({ block: 'center' })
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  target.animate(
    [{ backgroundColor: 'var(--tint)' }, { backgroundColor: 'transparent' }],
    { duration: 1600 }
  )
}

function ParagraphQuote({ blockId }: { blockId: string }) {
  const t = useCopy()

  // 面板只在浏览器中打开，此时原文已渲染。也涵盖代码、图片和产品卡片。
  const { postId } = usePostComments()
  const [block] = React.useState(() =>
    document.querySelector<HTMLElement>(
      `article[data-postid="${CSS.escape(postId)}"] [data-blockid="${CSS.escape(blockId.replace(/^en:/, ''))}"]`
    )
  )
  if (!block)
    return (
      <span className="text-xs text-[var(--muted)]">{t('原段落已移除')}</span>
    )
  const text =
    block.textContent?.trim() ||
    block.querySelector('img')?.alt ||
    t('查看原段落')
  return (
    <button
      type="button"
      title={t('定位到原段落')}
      onClick={() => {
        reveal(block)
        block
          .querySelector<HTMLElement>('[data-add-comment]')
          ?.focus({ preventScroll: true })
      }}
      className="my-2 block w-full truncate border-l-2 border-[var(--rim)] pl-2.5 text-left text-xs leading-5 text-[var(--muted)] transition-colors hover:border-[var(--link)] hover:text-[var(--link)]"
    >
      <span className="mr-2 font-medium">{t('原文')}</span>
      {text}
    </button>
  )
}

const CommentRow = React.memo(function CommentRow({
  comment,
  parent,
  compact,
  onReply,
  onJump,
}: {
  comment: Comment
  parent?: Comment
  compact: boolean
  onReply?: (comment: Comment) => void
  onJump: (id: string) => void
}) {
  const t = useCopy()
  const en = useEnglish()

  const name = parseDisplayName(comment.userInfo ?? {}, en)
  return (
    <div
      tabIndex={-1}
      data-commentid={comment.id}
      data-parentid={parent?.id}
      className={clsxm(
        'flex min-w-0 items-start gap-2.5 rounded-lg outline-none',
        !compact && 'sm:gap-3'
      )}
    >
      <CommentAvatar
        src={comment.userInfo?.imageUrl}
        size={36}
        className={clsxm(
          'shrink-0 rounded-full shadow-sm ring-1 ring-[var(--rim)]',
          compact
            ? 'h-6 w-6'
            : parent
              ? 'h-7 w-7 sm:h-8 sm:w-8'
              : 'h-8 w-8 sm:h-9 sm:w-9'
        )}
      />
      <div className="min-w-0 flex-1">
        <div className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1 text-xs [overflow-wrap:anywhere]">
          <b
            className={clsxm(
              'font-semibold text-[var(--ink)]',
              !compact && 'text-sm'
            )}
          >
            {name}
          </b>
          {parent && (
            <button
              type="button"
              title={parent.body.text}
              onClick={() => onJump(parent.id)}
              className="max-w-full truncate text-[var(--link)] hover:underline"
            >
              {en ? 'Reply to' : t('回复')} @
              {parseDisplayName(parent.userInfo ?? {}, en)}
            </button>
          )}
          <time
            dateTime={new Date(comment.createdAt).toISOString()}
            title={dayjs(comment.createdAt).format(
              en ? 'MMM D, YYYY HH:mm' : 'YYYY-MM-DD HH:mm'
            )}
            className="text-[var(--muted)]"
          >
            {dayjs(comment.createdAt)
              .locale(en ? 'en' : 'zh-cn')
              .fromNow()}
          </time>
          {onReply && (
            <button
              type="button"
              aria-label={en ? `Reply to ${name}` : `回复 ${name}`}
              onClick={() => onReply(comment)}
              className="icon-link -my-1.5 ml-auto inline-flex min-h-9 items-center gap-1 rounded-md text-[var(--muted)] hover:text-[var(--link)]"
            >
              <UTurnLeftIcon className="h-4 w-4" />
              {!compact && t('回复')}
            </button>
          )}
        </div>
        {!parent && !compact && comment.body.blockId && (
          <ParagraphQuote blockId={comment.body.blockId} />
        )}
        <div className="comment__message mt-1 text-sm text-[var(--ink)]">
          <CommentMarkdown>{comment.body.text}</CommentMarkdown>
        </div>
      </div>
    </div>
  )
})

export default function CommentPanel({ blockId }: { blockId?: string }) {
  const signedIn = !!useClerkSignedIn()
  return <Panel key={String(signedIn)} blockId={blockId} signedIn={signedIn} />
}

function Panel({ blockId, signedIn }: { blockId?: string; signedIn: boolean }) {
  const t = useCopy()
  const en = useEnglish()

  const {
    postId,
    englishBody,
    byBlock,
    byId,
    threads,
    isError,
    count,
    refetch,
  } = usePostComments()
  const compact = !!blockId
  const groups = blockId ? byBlock.get(blockId) ?? [] : threads
  const list = React.useRef<HTMLUListElement>(null)
  const textarea = React.useRef<HTMLTextAreaElement>(null)
  const [parent, setParent] = React.useState<Comment | null>(null)
  const [text, setText] = React.useState('')
  const [preview, setPreview] = React.useState(false)
  const client = useQueryClient()

  const jump = React.useCallback((id: string) => {
    const row = list.current?.querySelector<HTMLElement>(
      `[data-commentid="${CSS.escape(id)}"]`
    )
    if (row) {
      row.focus({ preventScroll: true })
      reveal(row)
    }
  }, [])
  const mutation = useMutation({
    mutationFn: async (
      payload: Pick<Comment, 'body' | 'parentId'>
    ): Promise<CommentDto> => {
      const res = await fetch(`/api/comments/${postId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error('Failed to post comment')
      return res.json()
    },
    onSuccess: async (data) => {
      const queryKey = ['comments', postId]
      await client.cancelQueries({ queryKey })
      const missingHistory = !client.getQueryData(queryKey)
      client.setQueryData<Comment[]>(queryKey, (prev = []) => [
        ...prev.filter((c) => c.id !== data.id),
        data,
      ])
      if (missingHistory) void client.invalidateQueries({ queryKey })
      setText('')
      setPreview(false)
      setParent(null)
      requestAnimationFrame(() => jump(data.id))
    },
  })
  const busy = mutation.isPending
  const valid = !!text.trim() && text.length <= MAX_COMMENT_LENGTH
  const reply = React.useCallback(
    (comment: Comment | null) => {
      if (busy) return
      setParent(comment)
      setPreview(false)
      requestAnimationFrame(() => {
        textarea.current?.focus({ preventScroll: true })
        textarea.current?.scrollIntoView({ block: 'center' })
      })
    },
    [busy]
  )

  const composer = signedIn ? (
    <form
      className="flex flex-col gap-2 text-left"
      onSubmit={(event) => {
        event.preventDefault()
        if (busy || !valid) return
        mutation.mutate({
          body: {
            blockId:
              parent?.body.blockId ??
              (englishBody && blockId ? 'en:' + blockId : blockId),
            text: text.trim(),
          },
          parentId: parent?.id,
        })
      }}
    >
      {parent && (
        <div className="flex items-center gap-1.5 rounded-lg bg-[var(--tint)] px-2 text-xs text-[var(--link)]">
          <UTurnLeftIcon className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {en ? 'Reply to' : t('回复')} @
            {parseDisplayName(parent.userInfo ?? {}, en)} · {parent.body.text}
          </span>
          <button
            type="button"
            aria-label={t('取消回复')}
            disabled={busy}
            onClick={() => reply(null)}
            className="ml-auto rounded p-2 hover:bg-[var(--hover)]"
          >
            <XSquareIcon className="h-4 w-4" />
          </button>
        </div>
      )}
      {preview ? (
        <div className="comment__message os-field min-h-20 px-3 py-2 text-sm text-[var(--ink)]">
          <CommentMarkdown>{text}</CommentMarkdown>
        </div>
      ) : (
        <TextareaAutosize
          ref={textarea}
          name="comment"
          aria-label={t('评论内容')}
          placeholder={
            parent
              ? t('写下你的回复…')
              : compact
                ? t('评论这一段…')
                : t('说说你的想法…')
          }
          className="os-field w-full resize-none px-3 py-2 text-sm leading-6"
          autoFocus={compact}
          minRows={compact ? 2 : 3}
          maxRows={8}
          value={text}
          disabled={busy}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === 'Enter' &&
              (event.metaKey || event.ctrlKey) &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault()
              event.currentTarget.form?.requestSubmit()
            }
          }}
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        {!compact && (
          <RichLink
            favicon={false}
            href={`https://docs.github.com/${en ? 'en' : 'zh'}/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax`}
            className="text-xs text-[var(--muted)] hover:text-[var(--link)]"
          >
            {t('支持 Markdown')}
          </RichLink>
        )}
        <div className="ml-auto flex items-center gap-2">
          {!!text && (
            <span
              className={clsxm(
                'text-xs tabular-nums',
                text.length > MAX_COMMENT_LENGTH
                  ? 'text-[var(--red)]'
                  : 'text-[var(--muted)]'
              )}
            >
              {text.length}/{MAX_COMMENT_LENGTH}
            </span>
          )}
          {!!text && (
            <ElegantTooltip content={preview ? t('关闭预览') : t('预览一下')}>
              <button
                aria-label={preview ? t('关闭预览') : t('预览一下')}
                type="button"
                className="icon-link inline-flex h-9 w-9 items-center justify-center"
                disabled={busy}
                onClick={() => setPreview(!preview)}
              >
                {preview ? (
                  <EyeCloseIcon className="h-[18px] w-[18px]" />
                ) : (
                  <EyeOpenIcon className="h-[18px] w-[18px]" />
                )}
              </button>
            </ElegantTooltip>
          )}
          <button
            type="submit"
            aria-label={t('发送评论')}
            disabled={busy || !valid}
            className="os-button os-primary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-sm"
          >
            <TiltedSendIcon className="h-[18px] w-[18px]" />
            {!compact &&
              (busy ? t('发送中') : parent ? t('发送回复') : t('发表评论'))}
          </button>
        </div>
      </div>
      {mutation.isError && (
        <p role="alert" className="text-xs text-[var(--red)]">
          {t('评论发送失败，请稍后重试。')}
        </p>
      )}
    </form>
  ) : (
    <SignIn />
  )

  const row = (comment: Comment, parent?: Comment) => (
    <CommentRow
      comment={comment}
      parent={parent}
      compact={compact}
      onJump={jump}
      onReply={signedIn ? reply : undefined}
    />
  )
  return (
    <div
      className={clsxm(
        'flex flex-col',
        compact
          ? 'max-h-[calc(90dvh-4rem)] w-[min(320px,calc(100vw-3.5rem))]'
          : 'mt-3'
      )}
    >
      <div
        className={
          compact ? 'order-last -mx-1 overflow-y-auto px-1 pb-1 pt-3' : 'mb-4'
        }
      >
        {composer}
      </div>
      {isError ? (
        <p role="alert" className="py-3 text-sm text-[var(--muted)]">
          {t('评论加载失败。')}
          <button
            type="button"
            className="text-[var(--link)]"
            onClick={() => void refetch()}
          >
            {t('重试')}
          </button>
        </p>
      ) : count === undefined ? (
        <p role="status" className="py-3 text-sm text-[var(--muted)]">
          {t('正在加载评论…')}
        </p>
      ) : (
        !compact &&
        !groups.length && (
          <p className="border-t border-[var(--line)] pt-5 text-sm text-[var(--muted)]">
            {t('还没有评论，来聊聊这篇文章吧。')}
          </p>
        )
      )}
      {!!groups.length && (
        <ul
          ref={list}
          className={clsxm(
            'divide-y divide-[var(--line)]',
            compact
              ? '-mx-4 max-h-[45dvh] min-h-0 overflow-y-auto border-b border-[var(--line)] px-4'
              : 'border-t border-[var(--line)]'
          )}
        >
          {groups.map(({ root, replies }) => (
            <li key={root.id} className={compact ? 'py-3' : 'py-5 last:pb-0'}>
              {row(root)}
              {!!replies.length && (
                <ul
                  className={clsxm(
                    'border-l border-[var(--line)]',
                    compact
                      ? 'ml-3 mt-3 space-y-3 pl-2'
                      : 'ml-4 mt-4 space-y-4 pl-3 sm:ml-[18px] sm:pl-7'
                  )}
                >
                  {replies.map((comment) => (
                    <li key={comment.id}>
                      {row(comment, byId.get(comment.parentId))}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
