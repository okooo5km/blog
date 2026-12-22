'use client'

import { useQuery } from '@tanstack/react-query'
import { useInView } from 'framer-motion'
import dynamic from 'next/dynamic'
import React from 'react'

import { NewCommentIcon } from '~/assets'
import { useCopy, useEnglish } from '~/components/Language'
import type { PostIDLessCommentDto as Comment } from '~/db/dto/comment.dto'
import { groupThreads, type Thread } from '~/lib/comment-threads'

const CommentPanel = dynamic(() => import('~/components/CommentPanel'), {
  ssr: false,
})
const empty: Comment[] = []

function useDiscussion(postId: string, englishBody: boolean) {
  const [currentBlockId, focusBlock] = React.useState<string | null>(null)
  const { data, isError, refetch } = useQuery<Comment[]>({
    queryKey: ['comments', postId],
    queryFn: async ({ signal }) => {
      const res = await fetch(`/api/comments/${postId}`, { signal })
      if (!res.ok) throw new Error('Failed to fetch comments')
      return res.json()
    },
    retry: false,
  })
  const index = React.useMemo(() => {
    const comments = (data ?? empty).filter(
      ({ body }) =>
        !body.blockId || body.blockId.startsWith('en:') === englishBody
    )
    const threads = groupThreads(comments)
    const byBlock = new Map<string, Thread<Comment>[]>()
    for (const thread of threads) {
      const id = thread.root.body.blockId?.replace(/^en:/, '')
      if (!id) continue
      const group = byBlock.get(id) ?? []
      group.push(thread)
      byBlock.set(id, group)
    }
    return { threads, byBlock, byId: new Map(comments.map((c) => [c.id, c])) }
  }, [data, englishBody])

  return {
    postId,
    englishBody,
    currentBlockId,
    focusBlock,
    count: data ? index.byId.size : undefined,
    isError,
    refetch,
    ...index,
  }
}

const Discussion = React.createContext<ReturnType<typeof useDiscussion> | null>(
  null
)

export function PostCommentsProvider({
  postId,
  children,
  englishBody,
}: React.PropsWithChildren<{ postId: string; englishBody: boolean }>) {
  const discussion = useDiscussion(postId, englishBody)
  return (
    <Discussion.Provider value={discussion}>{children}</Discussion.Provider>
  )
}

export function usePostComments() {
  const value = React.useContext(Discussion)
  if (!value) throw new Error('Missing PostCommentsProvider')
  return value
}

export function CommentLink() {
  const t = useCopy()
  const en = useEnglish()

  const { count } = usePostComments()
  return (
    <a
      href="#comments"
      className="inline-flex items-center gap-1.5 hover:text-[var(--link)]"
    >
      <NewCommentIcon className="h-4 w-4" />
      {count
        ? en
          ? `${count} comment${count === 1 ? '' : 's'}`
          : `${count} 条评论`
        : t('写评论')}
    </a>
  )
}

export function PostComments() {
  const t = useCopy()

  const { count } = usePostComments()
  const ref = React.useRef<HTMLElement>(null)
  const visible = useInView(ref, { once: true, margin: '600px 0px' })

  // 直达或登录跳回长文时，等页面布局稳定后校正锚点。用户已开始阅读则不再跳转。
  React.useEffect(() => {
    if (window.location.hash !== '#comments') return
    const align = () => {
      if (window.location.hash === '#comments') {
        ref.current?.scrollIntoView({ behavior: 'instant' })
      }
    }
    if (document.readyState === 'complete') {
      align()
      return
    }
    const controller = new AbortController()
    const { signal } = controller
    window.addEventListener(
      'load',
      () => {
        align()
        controller.abort()
      },
      { once: true, signal }
    )
    for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
      window.addEventListener(event, () => controller.abort(), {
        signal,
        passive: true,
      })
    }
    return () => controller.abort()
  }, [])

  return (
    <section
      ref={ref}
      id="comments"
      aria-labelledby="comments-title"
      className="os-card mt-8 min-h-40 scroll-mt-4 px-5 py-5 sm:px-8 sm:py-6"
    >
      <h2
        id="comments-title"
        className="flex items-baseline gap-2 text-lg font-semibold text-[var(--heading)]"
      >
        {t('评论')}
        {!!count && (
          <span className="text-sm font-normal tabular-nums text-[var(--muted)]">
            {count}
          </span>
        )}
      </h2>
      {visible && <CommentPanel />}
    </section>
  )
}
