'use client'

import * as React from 'react'

import {
  activateClerk,
  removeIsland,
  upsertIsland,
  useClerkStore,
} from './clerk-store'

type ClerkIslandProps = {
  children: React.ReactNode
  /** 占位元素标签，默认 div */
  as?: 'div' | 'span'
  className?: string
  /** 是否在挂载时激活 Clerk Host（默认 true）。 */
  activate?: boolean
  /** Host 的 ClerkProvider 就绪前显示的内容 */
  fallback?: React.ReactNode
}

/**
 * 在原位置渲染一个 `display: contents` 的占位元素，把 children 登记到唯一的
 * <ClerkHost>，由 Host 通过 portal 渲染进来（上下文来自唯一的 ClerkProvider）。
 * 支持同时存在多个岛屿（头像、评论面板、退场中的评论面板……）。
 */
export function ClerkIsland({
  children,
  as: Tag = 'div',
  className,
  activate = true,
  fallback = null,
}: ClerkIslandProps) {
  const id = React.useId()
  const [el, setEl] = React.useState<HTMLElement | null>(null)
  const ready = useClerkStore((s) => s.ready)

  // 每次渲染同步最新的 children；Host 只会重渲染 portal，不会造成循环。
  React.useLayoutEffect(() => {
    if (el) {
      upsertIsland({ id, el, node: children })
    }
  })

  React.useLayoutEffect(() => {
    return () => removeIsland(id)
  }, [id])

  React.useEffect(() => {
    if (activate) {
      activateClerk()
    }
  }, [activate])

  return (
    <>
      <Tag ref={setEl} className={className} style={{ display: 'contents' }} />
      {!ready && fallback}
    </>
  )
}
