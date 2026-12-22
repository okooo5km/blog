'use client'

import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs'
import { usePathname } from 'next/navigation'
import React from 'react'

import { UserArrowLeftIcon } from '~/assets'
import { ClerkIsland } from '~/components/clerk/ClerkIsland'
import { useCopy } from '~/components/Language'
import { type GuestbookDto } from '~/db/dto/guestbook.dto'

import { GuestbookFeeds } from './GuestbookFeeds'
import { GuestbookInput } from './GuestbookInput'

export function Guestbook(props: { messages?: GuestbookDto[] }) {
  const t = useCopy()

  const pathname = usePathname()

  return (
    <section className="os-card mt-9 sm:mt-10">
      <div className="os-bar min-h-[61px] px-5 py-4 sm:px-8 sm:py-3">
        <ClerkIsland
          fallback={
            <div
              aria-hidden
              className="h-9 w-24 rounded-lg bg-[var(--tint)] motion-safe:animate-pulse"
            />
          }
        >
          <SignedOut>
            <SignInButton mode="modal" forceRedirectUrl={pathname}>
              <button
                type="button"
                className="inline-flex min-h-9 items-center text-sm font-medium text-[var(--link)] hover:underline"
              >
                <UserArrowLeftIcon className="mr-1 h-5 w-5" />
                {t('登录留言')}
              </button>
            </SignInButton>
          </SignedOut>

          <SignedIn>
            <GuestbookInput />
          </SignedIn>
        </ClerkIsland>
      </div>

      <GuestbookFeeds messages={props.messages} />
    </section>
  )
}
