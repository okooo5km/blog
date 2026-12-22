'use client'

import { AnimatePresence, m } from 'framer-motion'
import dynamic from 'next/dynamic'
import React from 'react'

import { usePostComments } from '~/app/(main)/blog/PostComments'
import { NewCommentIcon, XIcon } from '~/assets'
import { CommentAvatar } from '~/components/CommentAvatar'
import { useCopy } from '~/components/Language'
import { HoverCard } from '~/components/ui/HoverCard'
import type { PostIDLessCommentDto } from '~/db/dto/comment.dto'
import { clsxm } from '~/lib/cn'

const importCommentPanel = () => import('~/components/CommentPanel')
const CommentPanel = dynamic(importCommentPanel, { ssr: false })

type CommentableProps = {
  className?: string
  blockId: string
}

function Root({ className, blockId }: CommentableProps) {
  const t = useCopy()

  const { byBlock, currentBlockId, focusBlock } = usePostComments()
  const isCommenting = currentBlockId === blockId
  const threads = byBlock.get(blockId)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const avatars = React.useRef<HTMLButtonElement>(null)
  const top3Users = React.useMemo(() => {
    if (!threads) {
      return []
    }

    const users = new Set<PostIDLessCommentDto['userId']>()
    const top3: PostIDLessCommentDto['userInfo'][] = []
    for (const comment of threads.flatMap(({ root, replies }) => [
      root,
      ...replies,
    ])) {
      if (users.has(comment.userId)) {
        continue
      }

      top3.push(comment.userInfo)
      users.add(comment.userId)

      if (top3.length >= 3) {
        break
      }
    }

    return top3
  }, [threads])

  const handleToggleCommenting = () => focusBlock(isCommenting ? null : blockId)

  return (
    <HoverCard.Root open={isCommenting}>
      <AnimatePresence>
        {top3Users.length > 0 && (
          <m.button
            ref={avatars}
            type="button"
            aria-label={t('查看段落评论')}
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
              <CommentAvatar
                key={idx}
                src={user?.imageUrl}
                size={20}
                className="pointer-events-none h-5 w-5 select-none rounded-full shadow-sm ring-2 ring-[var(--paper)]"
              />
            ))}
          </m.button>
        )}
      </AnimatePresence>
      <HoverCard.Trigger asChild>
        <button
          ref={trigger}
          type="button"
          data-add-comment=""
          aria-label={t('添加段落评论')}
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
              className="relative"
              asChild
              onEscapeKeyDown={() => focusBlock(null)}
              onPointerDownOutside={(event) => {
                const target = event.target
                if (
                  target instanceof Node &&
                  (trigger.current?.contains(target) ||
                    avatars.current?.contains(target))
                )
                  return
                focusBlock(null)
              }}
            >
              <m.div
                key="new-comment-wrapper"
                initial={{ opacity: 0, y: 4, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.985 }}
              >
                <header className="os-bar -mx-4 -mt-4 flex items-center justify-between py-1.5 pl-4 pr-2">
                  <span className="text-sm font-semibold">{t('段落评论')}</span>
                  <button
                    type="button"
                    aria-label={t('关闭段落评论')}
                    className="icon-link rounded-lg p-2.5 text-[color:var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[color:var(--ink)]"
                    onClick={handleToggleCommenting}
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                </header>
                <CommentPanel blockId={blockId} />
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
