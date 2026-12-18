'use client'

import { useMutation } from '@tanstack/react-query'
import { AnimatePresence, m } from 'framer-motion'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import React from 'react'
import { useSnapshot } from 'valtio'

import {
  addComment,
  blogPostState,
  clearBlockFocus,
  clearReply,
  focusBlock,
} from '~/app/(main)/blog/blog-post.state'
import { NewCommentIcon, XIcon } from '~/assets'
import { HoverCard } from '~/components/ui/HoverCard'
import {
  type CommentDto,
  type PostIDLessCommentDto,
} from '~/db/dto/comment.dto'
import { clsxm } from '~/lib/cn'

const MAX_COMMENT_LENGTH = 999

const importCommentPanel = () => import('~/components/CommentPanel')
const CommentPanel = dynamic(importCommentPanel, { ssr: false })

type CommentableProps = {
  className?: string
  blockId?: string
}

function Root({ className, blockId }: CommentableProps) {
  const { postId, comments, currentBlockId } = useSnapshot(blogPostState)
  const isCommenting = currentBlockId === blockId
  const currentComments = React.useMemo(
    () => comments.filter((c) => c.body.blockId === blockId),
    [comments, blockId]
  )
  const top3Users = React.useMemo(() => {
    if (currentComments.length === 0) {
      return []
    }

    const users = new Set<PostIDLessCommentDto['userId']>()
    const top3: PostIDLessCommentDto['userInfo'][] = []
    for (const comment of currentComments) {
      if (users.has(comment.userId)) {
        continue
      }

      if (comment.userInfo.imageUrl) {
        top3.push(comment.userInfo)
        users.add(comment.userId)
      }

      if (top3.length >= 3) {
        break
      }
    }

    return top3
  }, [currentComments])

  const formRef = React.useRef<HTMLFormElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const commentsRef = React.useRef<HTMLUListElement>(null)
  const scrollToComment = React.useCallback((id: string) => {
    setTimeout(() => {
      if (commentsRef.current) {
        commentsRef.current
          .querySelector(`[data-commentid="${id}"]`)
          ?.scrollIntoView({
            behavior: 'auto',
          })
      }
    }, 300)
  }, [])

  const {
    mutate: createComment,
    isPending: isLoading,
    isError,
  } = useMutation({
    mutationKey: ['comment', postId],
    mutationFn: async (comment: string) => {
      const res = await fetch(`/api/comments/${postId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          body: {
            blockId,
            text: comment,
          } satisfies CommentDto['body'],
          parentId: blogPostState.replyingTo?.id,
        }),
      })
      if (!res.ok) throw new Error('Failed to post comment')
      const data: CommentDto = await res.json()
      return data
    },
    onSuccess: (data) => {
      addComment(data)

      window.requestAnimationFrame(() => {
        scrollToComment(data.id)
      })

      window.dispatchEvent(new CustomEvent('clear-comment'))
    },
  })
  const onSubmit = React.useCallback(
    (e?: React.FormEvent<HTMLFormElement> | string) => {
      let comment = ''
      if (typeof e === 'string') {
        comment = e
      } else {
        e?.preventDefault()

        const form = e?.currentTarget || formRef.current
        if (form) {
          const formData = new FormData(form)
          comment = formData.get('comment') as string
        }
      }

      if (
        !comment ||
        typeof comment !== 'string' ||
        !comment.trim() ||
        comment.length > MAX_COMMENT_LENGTH
      ) {
        return
      }

      createComment(comment.trim())
    },
    [createComment]
  )

  React.useEffect(() => {
    if (!isCommenting) {
      clearReply()
    }
  }, [isCommenting])

  React.useEffect(() => {
    const event = 'scroll-to-comment'
    const handler = (e: Event) => {
      if (e instanceof CustomEvent && typeof e.detail === 'string') {
        scrollToComment(e.detail)
      }
    }
    window.addEventListener(event, handler)

    return () => {
      window.removeEventListener(event, handler)
    }
  }, [scrollToComment])

  const handleToggleCommenting = React.useCallback(() => {
    if (isCommenting) {
      clearBlockFocus()
    } else {
      focusBlock(blockId ?? null)
    }
  }, [blockId, isCommenting])

  // 面板内容经由全站唯一的 ClerkHost 通过 React portal 渲染，React 合成事件
  // 沿 Host 的树冒泡而不经过 HoverCard.Content，Radix DismissableLayer 会把面板内
  // （如 textarea）的点击/聚焦误判为“外部交互”。DOM 上目标仍在内容元素内，据此拦截。
  const preventDismissInside = React.useCallback((event: Event) => {
    const target = event.target
    if (target instanceof Node && contentRef.current?.contains(target)) {
      event.preventDefault()
    }
  }, [])

  return (
    <HoverCard.Root open={isCommenting}>
      <AnimatePresence>
        {top3Users.length > 0 && (
          <m.button
            type="button"
            aria-label="查看段落评论"
            aria-expanded={isCommenting}
            className={clsxm(
              'absolute -right-3 top-1 flex origin-top-right appearance-none flex-col items-center justify-end -space-y-1 md:right-[calc(100%+2.25rem)] md:w-16 md:flex-row md:-space-x-1.5 md:space-y-0',
              className
            )}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={handleToggleCommenting}
          >
            {top3Users.map((user, idx) => (
              <Image
                key={idx}
                src={user.imageUrl ?? ''}
                alt=""
                width={20}
                height={20}
                unoptimized
                className="pointer-events-none h-5 w-5 select-none rounded-full shadow-sm ring-2 ring-[var(--paper)]"
              />
            ))}
          </m.button>
        )}
      </AnimatePresence>
      <HoverCard.Trigger asChild>
        <button
          type="button"
          aria-label="添加段落评论"
          aria-expanded={isCommenting}
          className={clsxm(
            'absolute -right-4 top-0 flex h-7 w-7 items-center justify-center rounded-md bg-[var(--tint)] text-[color:var(--link)] opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 md:right-[calc(100%+6px)]',
            isCommenting && 'opacity-100',
            className
          )}
          onClick={handleToggleCommenting}
          onPointerEnter={() => void importCommentPanel()}
        >
          <NewCommentIcon className="pointer-events-none h-[18px] w-[18px] select-none" />
        </button>
      </HoverCard.Trigger>
      <AnimatePresence>
        {isCommenting && (
          <HoverCard.Portal forceMount>
            <HoverCard.Content
              side="top"
              align="start"
              ref={contentRef}
              className="relative"
              asChild
              onPointerDownOutside={preventDismissInside}
              onFocusOutside={preventDismissInside}
              onInteractOutside={preventDismissInside}
            >
              <m.div
                key="new-comment-wrapper"
                initial={{ opacity: 0, y: 4, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.985 }}
              >
                <header className="os-bar -mx-4 -mt-4 flex items-center justify-between py-1.5 pl-4 pr-2">
                  <span className="text-sm font-semibold">段落评论</span>
                  <button
                    type="button"
                    aria-label="关闭段落评论"
                    className="icon-link rounded-lg p-2.5 text-[color:var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[color:var(--ink)]"
                    onClick={handleToggleCommenting}
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                </header>
                <CommentPanel
                  comments={currentComments}
                  isLoading={isLoading}
                  isError={isError}
                  formRef={formRef}
                  commentsRef={commentsRef}
                  onSubmit={onSubmit}
                />
              </m.div>
            </HoverCard.Content>
          </HoverCard.Portal>
        )}
      </AnimatePresence>
    </HoverCard.Root>
  )
}

export const Commentable = React.memo(Root)
Commentable.displayName = 'Commentable'
Root.displayName = 'Commentable.Root'
