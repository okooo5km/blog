'use client'

import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs'
import { usePathname } from 'next/navigation'
import React from 'react'

import { UserArrowLeftIcon } from '~/assets'
import { ClerkIsland } from '~/components/clerk/ClerkIsland'
import { Button } from '~/components/ui/Button'
import { type GuestbookDto } from '~/db/dto/guestbook.dto'

import { GuestbookFeeds } from './GuestbookFeeds'
import { GuestbookInput } from './GuestbookInput'

export function Guestbook(props: { messages?: GuestbookDto[] }) {
  const pathname = usePathname()

  return (
    <section className="max-w-2xl">
      <ClerkIsland
        fallback={
          <div
            aria-hidden
            className="h-10 w-48 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800"
          />
        }
      >
        <SignedOut>
          <SignInButton mode="modal" forceRedirectUrl={pathname}>
            <Button type="button">
              <UserArrowLeftIcon className="mr-1 h-5 w-5" />
              登录后才可以留言噢
            </Button>
          </SignInButton>
        </SignedOut>

        <SignedIn>
          <GuestbookInput />
        </SignedIn>
      </ClerkIsland>

      <GuestbookFeeds messages={props.messages} />
    </section>
  )
}
