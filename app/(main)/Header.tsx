'use client'

import { AnimatePresence, m } from 'framer-motion'
import dynamic from 'next/dynamic'
import React from 'react'

import { NavigationBar } from '~/app/(main)/NavigationBar'
import { SearchDialog } from '~/app/(main)/search/SearchDialog'
import { ThemeSwitcher } from '~/app/(main)/ThemeSwitcher'
import { UserArrowLeftIcon } from '~/assets'
import { Avatar } from '~/components/Avatar'
import { useClerkStore } from '~/components/clerk/clerk-store'
import { preloadClerkHost } from '~/components/clerk/ClerkHost'
import { ClerkIsland } from '~/components/clerk/ClerkIsland'
import { ClientOnly } from '~/components/ClientOnly'
import { useCopy } from '~/components/Language'
import { Container } from '~/components/ui/Container'
import { Tooltip } from '~/components/ui/Tooltip'

import { LanguageSwitcher } from './LanguageSwitcher'

export function Header() {
  const [isShowingAltAvatar, setIsShowingAltAvatar] = React.useState(false)
  return (
    <header className="site-header sticky top-0 z-50">
      <Container className="py-3">
        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex flex-1">
            <Avatar
              onContextMenu={(event) => {
                event.preventDefault()
                setIsShowingAltAvatar((prev) => !prev)
              }}
            >
              <Avatar.Image alt={isShowingAltAvatar} />
            </Avatar>
          </div>
          <NavigationBar.Desktop className="hidden md:block" />
          <div className="flex items-center justify-end gap-0 min-[360px]:gap-1 sm:gap-2 md:flex-1">
            <SearchDialog />
            <LanguageSwitcher />
            <div className="w-10">
              <ClientOnly>
                <ThemeSwitcher />
              </ClientOnly>
            </div>
            <NavigationBar.Mobile className="relative z-50 md:hidden" />
            <div className="grid size-11 flex-none place-items-center md:size-10">
              <ClientOnly>
                <HeaderAuth />
              </ClientOnly>
            </div>
          </div>
        </div>
      </Container>
    </header>
  )
}

const importHeaderUserInfo = () => import('~/app/(main)/HeaderUserInfo')
const HeaderUserInfo = dynamic(importHeaderUserInfo, { ssr: false })

// Clerk 相关 cookie：__session / __client_uat（开发实例带后缀）。
// __client_uat 为 0 表示已登出。
function hasClerkSession() {
  return document.cookie.split(';').some((item) => {
    const [rawName, ...rest] = item.trim().split('=')
    const value = rest.join('=')
    if (rawName === '__session' || rawName.startsWith('__session_')) {
      return !!value
    }
    if (rawName === '__client_uat' || rawName.startsWith('__client_uat_')) {
      return !!value && value !== '0'
    }
    return false
  })
}

/**
 * 默认只渲染一个静态登录按钮，不加载 clerk-js。
 * 以下任一情况会切换为 Clerk 岛屿（由 (main) 布局里唯一的 ClerkHost 提供上下文）：
 * - 已有 Clerk 会话 cookie：直接显示头像；
 * - 点击登录按钮：加载后立即弹出登录窗口；
 * - Host 已被其他地方激活（评论、留言墙等）：由 Clerk 驱动，登录后头像自动出现，
 *   未登录时 SignedOut 按钮走 Clerk modal，已登录用户绝不会再触发 openSignIn。
 */
function HeaderAuth() {
  // HeaderAuth 位于 ClientOnly 之下（仅客户端挂载后渲染），可安全同步读取 cookie
  const [hasSession] = React.useState(() => hasClerkSession())
  const [requested, setRequested] = React.useState(false)
  const hostActive = useClerkStore((s) => s.active)
  // Clerk 尚未加载完成（signedIn 为 null）前，一直保留静态登录按钮，避免空档
  const clerkResolved = useClerkStore((s) => s.signedIn !== null)

  const requestSignIn = () => {
    preloadClerkHost()
    void importHeaderUserInfo()
    setRequested(true)
  }
  const preload = () => {
    preloadClerkHost()
    void importHeaderUserInfo()
  }

  const showIsland = hasSession || requested || hostActive
  const staticButton = (
    <StaticSignInButton onClick={requestSignIn} onPreload={preload} />
  )

  if (showIsland) {
    return (
      <>
        <ClerkIsland>
          <HeaderUserInfo openSignInOnLoad={requested} />
        </ClerkIsland>
        {/* 已有会话 cookie 的用户大概率已登录，不闪登录按钮 */}
        {!clerkResolved && !hasSession && staticButton}
      </>
    )
  }

  return staticButton
}

function StaticSignInButton({
  onClick,
  onPreload,
}: {
  onClick?: () => void
  onPreload?: () => void
}) {
  const t = useCopy()

  const [tooltipOpen, setTooltipOpen] = React.useState(false)

  return (
    <m.div
      className="pointer-events-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <Tooltip.Provider disableHoverableContent>
        <Tooltip.Root open={tooltipOpen} onOpenChange={setTooltipOpen}>
          <Tooltip.Trigger asChild>
            <button
              type="button"
              aria-label={t('登录')}
              className="icon-link grid h-11 w-11 place-items-center md:h-10 md:w-10"
              onPointerEnter={onPreload}
              onFocus={onPreload}
              onClick={onClick}
            >
              <UserArrowLeftIcon className="h-5 w-5" />
            </button>
          </Tooltip.Trigger>

          <AnimatePresence>
            {tooltipOpen && (
              <Tooltip.Portal forceMount>
                <Tooltip.Content asChild>
                  <m.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    {t('登录')}
                  </m.div>
                </Tooltip.Content>
              </Tooltip.Portal>
            )}
          </AnimatePresence>
        </Tooltip.Root>
      </Tooltip.Provider>
    </m.div>
  )
}
