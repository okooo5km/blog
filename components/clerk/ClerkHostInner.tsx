'use client'

import { zhCN } from '@clerk/localizations'
import { ClerkProvider, useAuth } from '@clerk/nextjs'
import * as React from 'react'
import { createPortal } from 'react-dom'

import {
  setClerkReady,
  setClerkSignedIn,
  useClerkStore,
} from './clerk-store'

function AuthSync() {
  const { isLoaded, isSignedIn } = useAuth()
  React.useEffect(() => {
    setClerkSignedIn(isLoaded ? !!isSignedIn : null)
  }, [isLoaded, isSignedIn])
  return null
}

/** Clerk 岛屿渲染失败时静默降级，避免拖垮整个页面。 */
class IslandErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error('[ClerkHost] island render failed', error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function Portals() {
  const islands = useClerkStore((s) => s.islands)
  return (
    <>
      {islands.map((i) => createPortal(i.node, i.el, i.id))}
    </>
  )
}

/** 全站唯一的 ClerkProvider（仅在激活后才会被加载）。 */
export default function ClerkHostInner() {
  React.useEffect(() => {
    setClerkReady(true)
    return () => setClerkReady(false)
  }, [])

  return (
    <ClerkProvider localization={zhCN}>
      <AuthSync />
      <IslandErrorBoundary>
        <Portals />
      </IslandErrorBoundary>
    </ClerkProvider>
  )
}
