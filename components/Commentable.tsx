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
import {
  NewCommentIcon,
  XIcon,
} from '~/assets'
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
  const [isCommenting, setIsCommenting] = React.useState(false)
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
            behavior: 'smooth',
          })
      }
    }, 300)
  }, [])

  const { mutate: createComment, isPending: isLoading } = useMutation({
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

  React.useEffect(() => {
    setIsCommenting(currentBlockId === blockId)
  }, [blockId, currentBlockId])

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
            className={clsxm(
              'absolute -right-2 top-[4px] flex origin-top-right appearance-none flex-col items-center justify-end -space-y-1 md:right-[calc(100%+1.65rem)] md:w-16 md:flex-row md:-space-x-1.5 md:space-y-0',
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
                className="pointer-events-none h-5 w-5 select-none rounded-full ring-2 ring-white dark:ring-zinc-800"
              />
            ))}
          </m.button>
        )}
      </AnimatePresence>
      <HoverCard.Trigger asChild>
        <button
          type="button"
          className={clsxm(
            'absolute -right-1 top-[5px] flex h-full origin-top-right translate-x-1.5 scale-95 transform-gpu appearance-none items-start opacity-0 transition-all group-hover:translate-x-0 group-hover:scale-100 group-hover:opacity-100 md:right-[calc(100%+6px)]',
            className
          )}
          onClick={handleToggleCommenting}
          onPointerEnter={() => void importCommentPanel()}
        >
          <NewCommentIcon className="pointer-events-none h-5 w-5 select-none rounded-xl bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 md:rounded-none md:bg-transparent" />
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
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
              >
                <button
                  type="button"
                  className="group absolute inset-x-0 -top-3 z-50 flex justify-end mr-1 mt-4"
                  onClick={handleToggleCommenting}
                >
                  <XIcon className="h-6 w-6 rounded-full border border-zinc-400/20 bg-white/95 p-1 text-zinc-500 backdrop-blur transition-all group-hover:w-12 group-hover:text-zinc-700 dark:border-zinc-500/30 dark:bg-zinc-800/95 dark:text-zinc-400 dark:group-hover:text-zinc-200" />
                </button>
                <CommentPanel
                  comments={currentComments}
                  isLoading={isLoading}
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

