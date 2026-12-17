'use client'

import {
  AnimatePresence,
  m,
  useMotionTemplate,
  useMotionValue,
} from 'framer-motion'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import React from 'react'

import { NavigationBar } from '~/app/(main)/NavigationBar'
import { ThemeSwitcher } from '~/app/(main)/ThemeSwitcher'
import { UserArrowLeftIcon } from '~/assets'
import { Avatar } from '~/components/Avatar'
import { useClerkStore } from '~/components/clerk/clerk-store'
import { preloadClerkHost } from '~/components/clerk/ClerkHost'
import { ClerkIsland } from '~/components/clerk/ClerkIsland'
import { ClientOnly } from '~/components/ClientOnly'
import { Container } from '~/components/ui/Container'
import { Tooltip } from '~/components/ui/Tooltip'
import { clsxm } from '~/lib/cn'
import { clamp } from '~/lib/math'
export function Header() {
  const isHomePage = usePathname() === '/'

  const headerRef = React.useRef<HTMLDivElement>(null)
  const avatarRef = React.useRef<HTMLDivElement>(null)
  const isInitial = React.useRef(true)

  const avatarX = useMotionValue(0)
  const avatarScale = useMotionValue(1)
  const avatarBorderX = useMotionValue(0)
  const avatarBorderScale = useMotionValue(1)

  React.useEffect(() => {
    const downDelay = avatarRef.current?.offsetTop ?? 0
    const upDelay = 64

    function setProperty(property: string, value: string | null) {
      document.documentElement.style.setProperty(property, value)
    }

    function removeProperty(property: string) {
      document.documentElement.style.removeProperty(property)
    }

    function updateHeaderStyles() {
      if (!headerRef.current) {
        return
      }

      const { top, height } = headerRef.current.getBoundingClientRect()
      const scrollY = clamp(
        window.scrollY,
        0,
        document.body.scrollHeight - window.innerHeight
      )

      if (isInitial.current) {
        setProperty('--header-position', 'sticky')
      }

      setProperty('--content-offset', `${downDelay}px`)

      if (isInitial.current || scrollY < downDelay) {
        setProperty('--header-height', `${downDelay + height}px`)
        setProperty('--header-mb', `${-downDelay}px`)
      } else if (top + height < -upDelay) {
        const offset = Math.max(height, scrollY - upDelay)
        setProperty('--header-height', `${offset}px`)
        setProperty('--header-mb', `${height - offset}px`)
      } else if (top === 0) {
        setProperty('--header-height', `${scrollY + height}px`)
        setProperty('--header-mb', `${-scrollY}px`)
      }

      if (top === 0 && scrollY > 0 && scrollY >= downDelay) {
        setProperty('--header-inner-position', 'fixed')
        removeProperty('--header-top')
        removeProperty('--avatar-top')
      } else {
        removeProperty('--header-inner-position')
        setProperty('--header-top', '0px')
        setProperty('--avatar-top', '0px')
      }
    }

    function updateAvatarStyles() {
      if (!isHomePage) {
        return
      }

      const fromScale = 1
      const toScale = 36 / 64
      const fromX = 0
      const toX = 2 / 16

      const scrollY = downDelay - window.scrollY

      let scale = (scrollY * (fromScale - toScale)) / downDelay + toScale
      scale = clamp(scale, fromScale, toScale)

      let x = (scrollY * (fromX - toX)) / downDelay + toX
      x = clamp(x, fromX, toX)

      avatarX.set(x)
      avatarScale.set(scale)

      const borderScale = 1 / (toScale / scale)

      avatarBorderX.set((-toX + x) * borderScale)
      avatarBorderScale.set(borderScale)

      setProperty('--avatar-border-opacity', scale === toScale ? '1' : '0')
    }

    function updateStyles() {
      updateHeaderStyles()
      updateAvatarStyles()
      isInitial.current = false
    }

    updateStyles()
    window.addEventListener('scroll', updateStyles, { passive: true })
    window.addEventListener('resize', updateStyles)

    return () => {
      window.removeEventListener('scroll', updateStyles)
      window.removeEventListener('resize', updateStyles)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHomePage])

  const avatarTransform = useMotionTemplate`translate3d(${avatarX}rem, 0, 0) scale(${avatarScale})`
  const avatarBorderTransform = useMotionTemplate`translate3d(${avatarBorderX}rem, 0, 0) scale(${avatarBorderScale})`

  const [isShowingAltAvatar, setIsShowingAltAvatar] = React.useState(false)
  const onAvatarContextMenu = React.useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      event.preventDefault()
      setIsShowingAltAvatar((prev) => !prev)
    },
    []
  )

  return (
    <>
      <m.header
        className={clsxm(
          'pointer-events-none relative z-50 mb-[var(--header-mb,0px)] flex flex-col',
          isHomePage
            ? 'h-[var(--header-height,180px)]'
            : 'h-[var(--header-height,64px)]'
        )}
        layout
        layoutRoot
      >
        <AnimatePresence>
          {isHomePage && (
            <>
              <div
                ref={avatarRef}
                className="order-last mt-[calc(theme(spacing.16)-theme(spacing.3))]"
              />
              <Container
                className="top-0 order-last -mb-3 pt-3"
                style={{
                  position:
                    'var(--header-position)' as React.CSSProperties['position'],
                }}
              >
                <m.div
                  className="top-[var(--avatar-top,theme(spacing.3))] w-full select-none"
                  style={{
                    position:
                      'var(--header-inner-position)' as React.CSSProperties['position'],
                  }}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    type: 'spring',
                    damping: 30,
                    stiffness: 200,
                  }}
                >
                  <m.div
                    className="relative inline-flex"
                    layoutId="avatar"
                    layout
                    onContextMenu={onAvatarContextMenu}
                  >
                    <m.div
                      className="absolute left-0 top-3 origin-left opacity-[var(--avatar-border-opacity,0)] transition-opacity"
                      style={{
                        transform: avatarBorderTransform,
                      }}
                    >
                      <Avatar />
                    </m.div>

                    <m.div
                      className="block h-16 w-16 origin-left"
                      style={{
                        transform: avatarTransform,
                      }}
                    >
                      <Avatar.Image
                        large
                        alt={isShowingAltAvatar}
                        className="block h-full w-full"
                      />
                    </m.div>
                  </m.div>
                </m.div>
              </Container>
            </>
          )}
        </AnimatePresence>
        <div
          ref={headerRef}
          className="top-0 z-10 h-16 pt-6"
          style={{
            position:
              'var(--header-position)' as React.CSSProperties['position'],
          }}
        >
          <Container
            className="top-[var(--header-top,theme(spacing.6))] w-full"
            style={{
              position:
                'var(--header-inner-position)' as React.CSSProperties['position'],
            }}
          >
            <div className="relative flex gap-4">
              <m.div
                className="flex flex-1"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  damping: 30,
                  stiffness: 200,
                }}
              >
                <AnimatePresence>
                  {!isHomePage && (
                    <m.div
                      layoutId="avatar"
                      layout
                      onContextMenu={onAvatarContextMenu}
                    >
                      <Avatar>
                        <Avatar.Image alt={isShowingAltAvatar} />
                      </Avatar>
                    </m.div>
                  )}
                </AnimatePresence>
              </m.div>
              <div className="flex flex-1 justify-end md:justify-center">
                <NavigationBar.Mobile className="pointer-events-auto relative z-50 md:hidden" />
                <NavigationBar.Desktop className="pointer-events-auto relative z-50 hidden md:block" />
              </div>
              <m.div
                className="flex justify-end gap-3 md:flex-1"
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
              >
                <ClientOnly>
                  <HeaderAuth />
                </ClientOnly>
                <div className="pointer-events-auto">
                  <ThemeSwitcher />
                </div>
              </m.div>
              {/* 
              <AnimatePresence>
                {!isHomePage && (
                  <m.div
                    className="absolute left-14 top-1 flex h-8 items-center"
                    initial={{ opacity: 0, scale: 0.3 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      transition: { delay: 1 },
                    }}
                  >
                    <Activity />
                  </m.div>
                )}
              </AnimatePresence> */}
            </div>
          </Container>
        </div>
      </m.header>
      {isHomePage && <div className="h-[--content-offset]" />}
    </>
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
  const [tooltipOpen, setTooltipOpen] = React.useState(false)

  return (
    <m.div
      className="pointer-events-auto"
      initial={{ opacity: 0, x: 25 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <Tooltip.Provider disableHoverableContent>
        <Tooltip.Root open={tooltipOpen} onOpenChange={setTooltipOpen}>
          <Tooltip.Trigger asChild>
            <button
              type="button"
              aria-label="登录"
              className="group h-10 rounded-full bg-gradient-to-b from-zinc-50/50 to-white/90 px-3 text-sm shadow-lg shadow-zinc-800/5 ring-1 ring-zinc-900/5 backdrop-blur transition dark:from-zinc-900/50 dark:to-zinc-800/90 dark:ring-white/10 dark:hover:ring-white/20"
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
                    登录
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
