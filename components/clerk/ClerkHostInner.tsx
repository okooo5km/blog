'use client'
import { enUS, zhCN } from '@clerk/localizations'
import { ClerkProvider, useAuth } from '@clerk/nextjs'
import { useTheme } from 'next-themes'
import * as React from 'react'
import { createPortal } from 'react-dom'

import { useLocale } from '~/components/Language'
import { localPath } from '~/lib/locale'

import { setClerkReady, setClerkSignedIn, useClerkStore } from './clerk-store'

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
  return <>{islands.map((i) => createPortal(i.node, i.el, i.id))}</>
}

/** 全站唯一的 ClerkProvider（仅在激活后才会被加载）。 */
export default function ClerkHostInner() {
  const { resolvedTheme } = useTheme()
  const locale = useLocale()
  const dark = resolvedTheme === 'dark'

  React.useEffect(() => {
    setClerkReady(true)
    return () => setClerkReady(false)
  }, [])

  return (
    <ClerkProvider
      localization={locale === 'en' ? enUS : zhCN}
      signInUrl={localPath('/sign-in', locale)}
      signUpUrl={localPath('/sign-up', locale)}
      signInFallbackRedirectUrl={localPath('/', locale)}
      signUpFallbackRedirectUrl={localPath('/', locale)}
      appearance={{
        variables: {
          colorPrimary: dark ? '#6a96ff' : '#4a77e5',
          colorNeutral: dark ? '#eef0f4' : '#333333',
          colorDanger: dark ? '#f0594e' : '#cf3a30',
          colorForeground: 'var(--ink)',
          colorMutedForeground: 'var(--muted)',
          colorBackground: 'var(--paper)',
          colorMuted: 'var(--console)',
          colorInput: 'var(--paper)',
          colorInputForeground: 'var(--ink)',
          colorBorder: 'var(--rim)',
          borderRadius: '13px',
          fontFamily: 'var(--font-sans), system-ui, sans-serif',
        },
        elements: {
          cardBox: 'os-card',
          formFieldInput: 'os-field',
          formButtonPrimary: 'os-button os-primary',
          socialButtonsBlockButton: 'os-button',
          alternativeMethodsBlockButton: 'os-button',
          userButtonPopoverCard: 'os-card',
        },
      }}
    >
      <AuthSync />
      <IslandErrorBoundary>
        <Portals />
      </IslandErrorBoundary>
    </ClerkProvider>
  )
}
