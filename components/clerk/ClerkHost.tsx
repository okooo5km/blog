'use client'

import dynamic from 'next/dynamic'

import { useClerkStore } from './clerk-store'

const importClerkHostInner = () => import('./ClerkHostInner')
const ClerkHostInner = dynamic(importClerkHostInner, { ssr: false })

/** 悬停/聚焦时预取 Host 代码（不激活）。 */
export function preloadClerkHost() {
  void importClerkHostInner()
}

/**
 * 在 (main) 布局中挂载一次。未激活时什么都不渲染、不下载 clerk；
 * 激活后渲染唯一的 ClerkProvider（作为布局的同级节点，不会重挂载页面树）。
 */
export function ClerkHost() {
  const active = useClerkStore((s) => s.active)
  return active ? <ClerkHostInner /> : null
}
