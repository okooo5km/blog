'use client'

import Link, { useLinkStatus } from 'next/link'
import { type ComponentProps } from 'react'
import { createPortal } from 'react-dom'

import { useCopy, useLocale } from '~/components/Language'
import { localPath } from '~/lib/locale'

function NavigationProgress() {
  const t = useCopy()

  const { pending } = useLinkStatus()

  if (!pending) return null

  // The portal keeps the indicator outside transformed cards and mobile menus.
  return createPortal(
    <div
      role="status"
      aria-label={t('正在打开页面')}
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5"
    >
      <span className="navigation-progress block h-full w-1/3 bg-cobalt-600 dark:bg-cobalt-400" />
      <span className="sr-only">{t('正在打开页面…')}</span>
    </div>,
    document.body
  )
}

export function NavigationLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  const locale = useLocale()
  return (
    <Link
      {...props}
      href={
        typeof props.href === 'string'
          ? localPath(props.href, locale)
          : props.href
      }
    >
      {children}
      <NavigationProgress />
    </Link>
  )
}
