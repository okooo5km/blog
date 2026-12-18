'use client'

import 'dayjs/locale/zh-cn'

import { SignedIn, SignedOut, SignInButton, useUser } from '@clerk/nextjs'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import React from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import { useSnapshot } from 'valtio'

import {
  blogPostState,
  clearReply,
  replyTo,
} from '~/app/(main)/blog/blog-post.state'
import {
  EyeCloseIcon,
  EyeOpenIcon,
  TiltedSendIcon,
  UserArrowLeftIcon,
  UTurnLeftIcon,
  XSquareIcon,
} from '~/assets'
import { ClerkIsland } from '~/components/clerk/ClerkIsland'
import { CommentMarkdown } from '~/components/CommentMarkdown'
import { RichLink } from '~/components/links/RichLink'
import { Button } from '~/components/ui/Button'
import { ElegantTooltip } from '~/components/ui/Tooltip'
import { type PostIDLessCommentDto } from '~/db/dto/comment.dto'
import { clsxm } from '~/lib/cn'
import { parseDisplayName } from '~/lib/string'

dayjs.extend(relativeTime)

const MAX_COMMENT_LENGTH = 999

type CommentPanelProps = {
  comments: PostIDLessCommentDto[]
  isLoading: boolean
  isError: boolean
  formRef: React.RefObject<HTMLFormElement | null>
  commentsRef: React.RefObject<HTMLUListElement | null>
  onSubmit: (e?: React.FormEvent<HTMLFormElement> | string) => void
}

function PanelContent({
  comments,
  isLoading,
  isError,
  formRef,
  commentsRef,
  onSubmit,
}: CommentPanelProps) {
  const pathname = usePathname()
  const { user: me } = useUser()
  const isMe = React.useCallback(
    (comment: PostIDLessCommentDto) => comment.userId === me?.id,
    [me?.id]
  )

  return (
    <section className="flex max-h-[calc(90dvh-4rem)] w-[min(320px,calc(100vw-3.5rem))] flex-col">
      {comments.length > 0 && (
        <ul
          ref={commentsRef}
          className="-mx-4 max-h-[45dvh] min-h-0 space-y-3 overflow-y-auto border-b border-[var(--line)] bg-[var(--console)] p-4"
        >
          {comments.map((c) => (
            <CommentItem key={c.id} {...c} isMe={isMe} />
          ))}
        </ul>
      )}
      <form
        className={clsxm(
          '-mx-1 flex flex-col gap-2 overflow-y-auto px-1 pb-1 pt-3 transition-opacity motion-safe:scroll-smooth',
          isLoading && 'pointer-events-none opacity-50'
        )}
        ref={formRef}
        onSubmit={onSubmit}
      >
        <SignedIn>
          <CommentTextarea isLoading={isLoading} onSubmit={onSubmit} />
          {isError && (
            <p role="alert" className="text-xs text-[color:var(--red)]">
              评论发送失败，请稍后重试。
            </p>
          )}
        </SignedIn>

        <SignedOut>
          <div className="flex justify-center">
            <SignInButton mode="modal" forceRedirectUrl={pathname}>
              <Button type="button">
                <UserArrowLeftIcon className="mr-1 h-5 w-5" />
                登录后参与讨论
              </Button>
            </SignInButton>
          </div>
        </SignedOut>
      </form>
    </section>
  )
}

/**
 * 评论面板：只在用户打开评论浮层时才被动态加载，
 * Clerk（clerk-js）与 react-markdown 也随之延迟到这一刻。
 * Clerk 上下文来自 (main) 布局里唯一的 ClerkHost（通过 ClerkIsland portal）。
 */
export default function CommentPanel(props: CommentPanelProps) {
  return (
    <ClerkIsland>
      <PanelContent {...props} />
    </ClerkIsland>
  )
}

function Comment({
  isMe,
  ...c
}: PostIDLessCommentDto & {
  isMe: (comment: PostIDLessCommentDto) => boolean
}) {
  const isMyself = React.useMemo(() => isMe(c), [c, isMe])
  const onClickReply = React.useCallback(() => {
    replyTo(c)
  }, [c])
  const parentComment = React.useMemo(
    () =>
      c.parentId
        ? blogPostState.comments.find(({ id }) => id === c.parentId)
        : null,
    [c]
  )

  return (
    <li data-commentid={c.id} data-parentid={parentComment?.id}>
      <div
        className={clsxm(
          'flex w-full items-stretch gap-2',
          isMyself ? 'flex-row-reverse' : 'flex-row'
        )}
      >
        <div className="flex w-6 shrink-0 items-end">
          <Image
            src={c.userInfo.imageUrl ?? ''}
            alt=""
            className="h-6 w-6 select-none rounded-full shadow-sm ring-1 ring-[var(--rim)]"
            width={24}
            height={24}
            unoptimized
          />
        </div>
        <div
          className={clsxm(
            'flex min-w-0 flex-1 flex-col',
            isMyself ? 'items-end' : 'items-start'
          )}
        >
          <span
            className={clsxm(
              'flex max-w-full items-center gap-2 text-xs font-semibold text-[color:var(--ink)]',
              isMyself && 'flex-row-reverse'
            )}
          >
            {!isMyself && (
              <span className="truncate">{parseDisplayName(c.userInfo)}</span>
            )}
            <span className="shrink-0 select-none text-[11px] font-normal text-[color:var(--muted)]">
              {dayjs(c.createdAt).locale('zh-cn').fromNow()}
            </span>
          </span>

          <div
            className={clsxm(
              'comment__message relative rounded-[10px] border border-[var(--rim)] px-2.5 py-1.5 text-sm text-[color:var(--ink)] shadow-sm',
              isMyself
                ? 'max-w-full rounded-br-sm bg-[var(--tint)]'
                : 'max-w-[calc(100%-2rem)] rounded-bl-sm bg-[var(--paper)]'
            )}
          >
            {!isMyself && (
              <div className="absolute left-full top-0 pl-1">
                <ElegantTooltip content="回复">
                  <button
                    aria-label="回复"
                    type="button"
                    className="icon-link flex h-7 w-7 items-center justify-center rounded-md text-[color:var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[color:var(--link)]"
                    onClick={onClickReply}
                  >
                    <UTurnLeftIcon className="h-4 w-4" />
                  </button>
                </ElegantTooltip>
              </div>
            )}
            {parentComment && (
              <button
                type="button"
                className="mb-1 block w-full border-l-2 border-[var(--accent)] pl-1.5 text-left text-xs text-zinc-600 hover:text-[color:var(--link)] dark:text-zinc-300"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent('scroll-to-comment', {
                      detail: parentComment.id,
                    })
                  )
                }
              >
                <span className="font-semibold">
                  {parseDisplayName(parentComment.userInfo)}
                </span>
                <span className="line-clamp-1 w-full max-w-[240px]">
                  {parentComment.body.text}
                </span>
              </button>
            )}
            <CommentMarkdown>{c.body.text}</CommentMarkdown>
          </div>
        </div>
      </div>
    </li>
  )
}

const CommentItem = React.memo(Comment)
CommentItem.displayName = 'Commentable.CommentItem'
Comment.displayName = 'Commentable.Comment'

type CommentTextareaProps = {
  isLoading?: boolean
  onSubmit?: (comment: string) => void
}
function CommentTextarea({ isLoading, onSubmit }: CommentTextareaProps) {
  const { user: me } = useUser()
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const [comment, setComment] = React.useState('')
  const [isPreviewing, setIsPreviewing] = React.useState(false)

  const reduceMotion = useReducedMotion()
  const { replyingTo } = useSnapshot(blogPostState)

  const onClickSend = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      onSubmit?.(comment)
    },
    [onSubmit, comment]
  )
  const onKeydown = React.useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && e.metaKey) {
        e.preventDefault()
        onSubmit?.(comment)
      }
    },
    [onSubmit, comment]
  )
  React.useEffect(() => {
    const handler = () => {
      setComment('')
      setIsPreviewing(false)
      clearReply()
    }
    window.addEventListener('clear-comment', handler)

    return () => {
      window.removeEventListener('clear-comment', handler)
    }
  }, [])

  React.useEffect(() => {
    if (replyingTo) {
      textareaRef.current?.focus()
    }
  }, [replyingTo])

  return (
    <>
      <AnimatePresence>
        {replyingTo && (
          <m.header
            className="flex w-full items-stretch justify-between gap-1.5 overflow-hidden rounded-md bg-[var(--tint)] px-2 text-[color:var(--link)]"
            transition={reduceMotion ? { duration: 0 } : undefined}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="flex items-center">
              <UTurnLeftIcon className="h-4 w-4" />
            </div>
            <span className="min-w-0 flex-1 truncate py-1 text-xs">
              {replyingTo.body.text}
            </span>
            <div className="flex items-center">
              <button
                type="button"
                aria-label="取消回复"
                className="rounded p-1 hover:bg-[var(--hover)]"
                onClick={clearReply}
              >
                <XSquareIcon className="h-4 w-4" />
              </button>
            </div>
          </m.header>
        )}
      </AnimatePresence>
      <div className="flex w-full items-start gap-2">
        {isPreviewing ? (
          <div className="comment__message os-panel min-h-16 min-w-0 flex-1 px-2.5 py-1.5 text-sm text-[color:var(--ink)]">
            <CommentMarkdown>{comment}</CommentMarkdown>
          </div>
        ) : (
          <TextareaAutosize
            ref={textareaRef}
            id="comment"
            name="comment"
            aria-label="评论内容"
            className="os-field block min-h-16 min-w-0 flex-1 resize-none px-2.5 py-1.5 text-sm leading-6"
            placeholder={
              replyingTo
                ? `回复 ${parseDisplayName(replyingTo.userInfo)} 的评论...`
                : '留下你的评论吧...'
            }
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyDown={onKeydown}
            disabled={isLoading}
            maxRows={8}
            autoFocus
          />
        )}
        <Image
          src={me?.imageUrl ?? ''}
          alt=""
          className="h-6 w-6 select-none rounded-full shadow-sm ring-1 ring-[var(--rim)]"
          width={24}
          height={24}
          unoptimized
        />
      </div>
      <footer className="flex min-h-8 w-full flex-wrap items-center gap-2">
        <span
          className={clsxm(
            'select-none text-xs leading-5 text-[color:var(--muted)] transition-opacity',
            comment.length > 0 ? 'opacity-100' : 'invisible'
          )}
        >
          支持 <b>Markdown</b> 与{' '}
          <RichLink
            favicon={false}
            href="https://docs.github.com/zh/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"
            className="font-semibold text-[color:var(--link)] hover:underline"
          >
            GFM
          </RichLink>
        </span>
        <AnimatePresence>
          {comment.length > 0 && (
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
                  comment.length > MAX_COMMENT_LENGTH
                    ? 'text-[color:var(--red)]'
                    : 'text-[color:var(--muted)]'
                )}
              >
                {comment.length}/{MAX_COMMENT_LENGTH}
              </span>

              <ElegantTooltip content={isPreviewing ? '关闭预览' : '预览一下'}>
                <button
                  aria-label={isPreviewing ? '关闭预览' : '预览一下'}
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

              <ElegantTooltip content="发送">
                <button
                  aria-label="发送评论"
                  className="os-button os-primary inline-flex h-8 w-10 items-center justify-center"
                  type="submit"
                  disabled={isLoading}
                  onClick={onClickSend}
                >
                  <TiltedSendIcon className="h-[18px] w-[18px]" />
                </button>
              </ElegantTooltip>
            </m.aside>
          )}
        </AnimatePresence>
      </footer>
    </>
  )
}
