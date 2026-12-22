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
import { useCopy } from '~/components/Language'
import { Tooltip } from '~/components/ui/Tooltip'

/** 登录弹窗：由静态登录按钮触发加载 Clerk 后立即打开 */
export function AutoOpenSignIn({ hash = '' }: { hash?: string }) {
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
      clerk.openSignIn({ forceRedirectUrl: pathname + hash })
    }
  }, [clerk, pathname, hash, isLoaded, isSignedIn])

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
  const t = useCopy()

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
        return GitHubBrandIcon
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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Tooltip.Provider disableHoverableContent>
            <Tooltip.Root open={tooltipOpen} onOpenChange={setTooltipOpen}>
              <SignInButton mode="modal" forceRedirectUrl={pathname}>
                <Tooltip.Trigger asChild>
                  <button
                    type="button"
                    aria-label={t('登录')}
                    className="icon-link grid h-11 w-11 place-items-center md:h-10 md:w-10"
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
                        {t('登录')}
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
