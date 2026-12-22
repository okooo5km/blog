'use client'

import type React from 'react'

import { useEnglish } from '~/components/Language'
import { NavigationLink as Link } from '~/components/links/NavigationLink'
import { Container } from '~/components/ui/Container'
import { navigationItems } from '~/config/nav'

import { FooterSponsorLinks } from './FooterSponsorLinks'
import { VisitorStats } from './VisitorStats'

function NavLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link href={href} className="transition hover:text-[var(--link)]">
      {children}
    </Link>
  )
}

function Links() {
  const en = useEnglish()

  return (
    <nav className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">
      {navigationItems.map(({ href, text, textEn }) => (
        <NavLink key={href} href={href}>
          {en ? textEn : text}
        </NavLink>
      ))}
    </nav>
  )
}

export function Footer({ year }: { year: number }) {
  return (
    <footer className="site-footer mt-12 sm:mt-16">
      <Container.Outer>
        <div className="py-7">
          <Container.Inner>
            <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
              <p className="text-sm text-[var(--muted)]">
                &copy; {year} 5km.studio
              </p>
              <Links />
            </div>
          </Container.Inner>
          <Container.Inner className="mt-4">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <VisitorStats />
              <FooterSponsorLinks />
            </div>
          </Container.Inner>
        </div>
      </Container.Outer>
    </footer>
  )
}
