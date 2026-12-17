'use client'

import {
  SignedIn,
  SignedOut,
  SignInButton,
  useAuth,
  useClerk,
  UserButton,
  useUser,
} from '@clerk/nextjs'
import { AnimatePresence, m } from 'framer-motion'
import { usePathname } from 'next/navigation'
import React from 'react'

import {
  GitHubBrandIcon,
  GoogleBrandIcon,
  MailIcon,
  UserArrowLeftIcon,
} from '~/assets'
import { Tooltip } from '~/components/ui/Tooltip'

/** 登录弹窗：由静态登录按钮触发加载 Clerk 后立即打开 */
function AutoOpenSignIn() {
  const clerk = useClerk()
  const pathname = usePathname()
  const { isLoaded, isSignedIn } = useAuth()
  const opened = React.useRef(false)
  React.useEffect(() => {
    if (!isLoaded || opened.current) {
      return
    }
    opened.current = true
    // 已登录（例如刚通过评论/留言登录过）的用户不再弹登录窗口
    if (!isSignedIn) {
      clerk.openSignIn({ forceRedirectUrl: pathname })
    }
  }, [clerk, pathname, isLoaded, isSignedIn])

  return null
}

export default function HeaderUserInfo({
  openSignInOnLoad = false,
}: {
  openSignInOnLoad?: boolean
}) {
  return (
    <>
      {openSignInOnLoad && <AutoOpenSignIn />}
      <UserInfo />
    </>
  )
}

function UserInfo() {
  const [tooltipOpen, setTooltipOpen] = React.useState(false)
  const pathname = usePathname()
  const { user } = useUser()
  const StrategyIcon = React.useMemo(() => {
    const strategy = user?.primaryEmailAddress?.verification.strategy
    if (!strategy) {
      return null
    }

    switch (strategy) {
      case 'from_oauth_github':
        return GitHubBrandIcon as (
          props: React.ComponentProps<'svg'>
        ) => React.JSX.Element
      case 'from_oauth_google':
        return GoogleBrandIcon
      default:
        return MailIcon
    }
  }, [user?.primaryEmailAddress?.verification.strategy])

  return (
    <AnimatePresence>
      <SignedIn key="user-info">
        <m.div
          className="pointer-events-auto relative flex h-10 items-center"
          initial={{ opacity: 0, x: 25 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 25 }}
        >
          <UserButton
            afterSignOutUrl={pathname}
            appearance={{
              elements: {
                avatarBox: 'w-9 h-9 ring-2 ring-white/20',
              },
            }}
          />
          {StrategyIcon && (
            <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-4 w-4 select-none items-center justify-center rounded-full bg-white dark:bg-zinc-900">
              <StrategyIcon className="h-3 w-3" />
            </span>
          )}
        </m.div>
      </SignedIn>
      <SignedOut key="sign-in">
        <m.div
          className="pointer-events-auto"
          initial={{ opacity: 0, x: 25 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 25 }}
        >
          <Tooltip.Provider disableHoverableContent>
            <Tooltip.Root open={tooltipOpen} onOpenChange={setTooltipOpen}>
              <SignInButton mode="modal" forceRedirectUrl={pathname}>
                <Tooltip.Trigger asChild>
                  <button
                    type="button"
                    aria-label="登录"
                    className="group h-10 rounded-full bg-gradient-to-b from-zinc-50/50 to-white/90 px-3 text-sm shadow-lg shadow-zinc-800/5 ring-1 ring-zinc-900/5 backdrop-blur transition dark:from-zinc-900/50 dark:to-zinc-800/90 dark:ring-white/10 dark:hover:ring-white/20"
                  >
                    <UserArrowLeftIcon className="h-5 w-5" />
                  </button>
                </Tooltip.Trigger>
              </SignInButton>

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
      </SignedOut>
    </AnimatePresence>
  )
}
