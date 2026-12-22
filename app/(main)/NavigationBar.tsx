'use client'

import { Popover, type PopoverProps, Transition } from '@headlessui/react'
import { m } from 'framer-motion'
import { Menu } from 'lucide-react'
import { usePathname } from 'next/navigation'
import React from 'react'

import { ClientOnly } from '~/components/ClientOnly'
import { useCopy, useEnglish } from '~/components/Language'
import { NavigationLink as Link } from '~/components/links/NavigationLink'
import { navigationItems } from '~/config/nav'
import { unprefixed } from '~/lib/locale'

import { ThemeSwitcher } from './ThemeSwitcher'

function useActivePath(href: string) {
  const path = unprefixed(usePathname())
  return path === href || (href !== '/' && path.startsWith(href + '/'))
}

function NavItem({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  const isActive = useActivePath(href)

  return (
    <li>
      <Link
        href={href}
        aria-current={isActive ? 'page' : undefined}
        className="relative block whitespace-nowrap rounded-md px-2.5 py-2 transition-colors hover:text-[var(--link)] aria-[current=page]:text-[var(--link)] lg:px-4"
      >
        {children}
        {isActive && (
          <m.span
            className="absolute inset-x-0 bottom-0 mx-auto h-0.5 w-4 rounded-sm bg-[var(--accent)]"
            layoutId="active-nav-item"
            transition={{ duration: 0.22, ease: [0.2, 0.75, 0.25, 1] }}
          />
        )}
      </Link>
    </li>
  )
}

function Desktop({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const en = useEnglish()

  return (
    <nav className={className} {...props}>
      <ul className="flex gap-1 text-sm font-medium text-[var(--heading)]">
        {navigationItems.map(({ href, text, textEn }) => (
          <NavItem key={href} href={href}>
            {en ? textEn : text}
          </NavItem>
        ))}
      </ul>
    </nav>
  )
}

function MobileNavItem({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <li>
      <Popover.Button
        as={Link}
        href={href}
        aria-current={useActivePath(href) ? 'page' : undefined}
        className="block px-5 py-3.5 transition-colors hover:bg-[var(--hover)] active:bg-[var(--hover)] aria-[current=page]:text-[var(--link)]"
      >
        {children}
      </Popover.Button>
    </li>
  )
}

function Mobile(props: PopoverProps<'div'>) {
  const t = useCopy()
  const en = useEnglish()

  return (
    <Popover {...props}>
      <Popover.Button
        aria-label={t('菜单')}
        className="icon-link grid h-11 w-11 place-items-center rounded-lg aria-expanded:text-[var(--link)]"
      >
        <Menu aria-hidden size={22} strokeWidth={1.8} />
      </Popover.Button>
      <Transition.Root>
        <Transition.Child
          as={React.Fragment}
          enter="motion-safe:transition motion-safe:duration-150 motion-safe:ease-out"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="motion-safe:transition motion-safe:duration-100 motion-safe:ease-in"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <Popover.Overlay className="fixed inset-0 z-50 bg-zinc-800/40 backdrop-blur dark:bg-black/80" />
        </Transition.Child>
        <Transition.Child
          as={React.Fragment}
          enter="motion-safe:transition motion-safe:duration-150 motion-safe:ease-out"
          enterFrom="opacity-0 motion-safe:-translate-y-1 motion-safe:scale-[0.985]"
          enterTo="opacity-100"
          leave="motion-safe:transition motion-safe:duration-100 motion-safe:ease-in"
          leaveFrom="opacity-100"
          leaveTo="opacity-0 motion-safe:-translate-y-1 motion-safe:scale-[0.985]"
        >
          <Popover.Panel
            focus
            className="os-popup fixed inset-x-4 top-4 z-50 origin-top overflow-hidden"
          >
            <div className="os-bar flex flex-row-reverse items-center justify-between px-5 py-3">
              <Popover.Button
                aria-label={t('关闭菜单')}
                className="icon-link -my-1 -mr-1.5 grid h-11 w-11 place-items-center rounded-lg"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-6 w-6 text-zinc-500 dark:text-zinc-400"
                >
                  <path
                    d="m17.25 6.75-10.5 10.5M6.75 6.75l10.5 10.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Popover.Button>
              <h2 className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                {t('站内导航')}
              </h2>
            </div>
            <nav>
              <ul className="divide-y divide-[var(--line)] text-base">
                {navigationItems.map(({ href, text, textEn }) => (
                  <MobileNavItem key={href} href={href}>
                    {en ? textEn : text}
                  </MobileNavItem>
                ))}
              </ul>
            </nav>
            <div className="hidden justify-center border-t border-[var(--line)] py-2 max-[360px]:flex">
              <ClientOnly>
                <ThemeSwitcher />
              </ClientOnly>
            </div>
          </Popover.Panel>
        </Transition.Child>
      </Transition.Root>
    </Popover>
  )
}

export const NavigationBar = {
  Desktop,
  Mobile,
} as const
