'use client'

import { AnimatePresence } from 'framer-motion'
import { m } from 'framer-motion'
import Image from 'next/image'
import Link, { type LinkProps } from 'next/link'
import React from 'react'

import { useEnglish, useLocale } from '~/components/Language'
import { RichLink } from '~/components/links/RichLink'
import { HoverCard } from '~/components/ui/HoverCard'
import { env } from '~/env.mjs'
import { clsxm } from '~/lib/cn'
import { makeBlurDataURL } from '~/lib/image'
import { localPath } from '~/lib/locale'

type PeekabooLinkProps = LinkProps &
  React.ComponentPropsWithoutRef<'a'> & {
    children: React.ReactNode
  }
export function PeekabooLink({
  href,
  children,
  className,
  ...props
}: PeekabooLinkProps) {
  const en = useEnglish()

  const locale = useLocale()
  const [isOpen, setIsOpen] = React.useState(false)

  // if it's a relative link, use a fallback Link
  if (!href.startsWith('http')) {
    return (
      <Link
        href={localPath(href, locale)}
        className={clsxm(className)}
        {...props}
      >
        {children}
      </Link>
    )
  }

  if (!env.NEXT_PUBLIC_SITE_LINK_PREVIEW_ENABLED) {
    return (
      <RichLink
        href={href}
        className={clsxm(
          'font-semibold text-[var(--link)] hover:underline',
          className
        )}
        target="_blank"
        {...props}
      >
        {children}
      </RichLink>
    )
  }

  function onOpenChange(open: boolean) {
    setIsOpen(open)
  }

  return (
    <HoverCard.Root openDelay={220} closeDelay={80} onOpenChange={onOpenChange}>
      <HoverCard.Trigger asChild>
        <RichLink
          href={href}
          className={clsxm(
            'font-semibold text-[var(--link)] hover:underline',
            className
          )}
          target="_blank"
          {...props}
        >
          {children}
        </RichLink>
      </HoverCard.Trigger>
      <AnimatePresence mode="wait">
        {isOpen && (
          <HoverCard.Portal forceMount>
            <HoverCard.Content asChild collisionPadding={12}>
              <m.div
                className="pointer-events-none relative z-50 aspect-[8/5] w-[400px] max-w-[calc(100vw-1.5rem)] origin-top overflow-hidden !p-0"
                initial={{
                  opacity: 0,
                  scale: 0.985,
                  y: 4,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.98,
                  y: 4,
                }}
                transition={{
                  duration: 0.16,
                }}
              >
                <Image
                  src={`/api/link-preview?url=${href}`}
                  alt={en ? `Preview of ${href}` : `${href} 的预览图`}
                  className="pointer-events-none absolute left-0 top-0 h-full w-full rounded-xl object-cover"
                  placeholder="blur"
                  blurDataURL={makeBlurDataURL(16, 16)}
                  width={400}
                  height={250}
                  unoptimized
                />
              </m.div>
            </HoverCard.Content>
          </HoverCard.Portal>
        )}
      </AnimatePresence>
    </HoverCard.Root>
  )
}
