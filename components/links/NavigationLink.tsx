'use client'

import Link, { useLinkStatus } from 'next/link'
import { type ComponentProps } from 'react'
import { createPortal } from 'react-dom'

function NavigationProgress() {
  const { pending } = useLinkStatus()

  if (!pending) return null

  // The portal keeps the indicator outside transformed cards and mobile menus.
  return createPortal(
    <div
      role="status"
      aria-label="正在打开页面"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5"
    >
      <span className="navigation-progress block h-full w-1/3 bg-cobalt-600 dark:bg-cobalt-400" />
      <span className="sr-only">正在打开页面…</span>
    </div>,
    document.body
  )
}

export function NavigationLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <NavigationProgress />
    </Link>
  )
}
