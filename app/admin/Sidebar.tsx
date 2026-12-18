'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import {
  DashboardIcon,
  HomeIcon,
  NewCommentIcon,
  SubscriberIcon,
  TiltedSendIcon,
} from '~/assets'
import { clsxm } from '~/lib/cn'

import logo from './../apple-icon.png'

const navigation = [
  { name: '仪表盘', href: '', icon: DashboardIcon },
  { name: '评论', href: '/comments', icon: NewCommentIcon },
  { name: '订阅', href: '/subscribers', icon: SubscriberIcon },
  { name: 'Newsletters', href: '/newsletters', icon: TiltedSendIcon },
]

export function Sidebar() {
  const pathname = usePathname()
  function isActive(href: string) {
    const section = `/admin${href}`
    return (
      pathname === section ||
      (href !== '' && pathname.startsWith(`${section}/`))
    )
  }

  return (
    <aside className="border-b border-[var(--rim)] bg-[var(--paper)] lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-60 lg:flex-col lg:border-b-0 lg:border-r">
      <div className="os-bar flex items-center justify-between px-4 py-3 lg:px-5 lg:py-5">
        <Image
          className="h-8 w-auto rounded-lg shadow-sm"
          src={logo}
          alt="5km"
        />
        <Link
          href="/"
          className="os-button flex items-center gap-2 px-3 py-1 text-xs font-medium"
        >
          <HomeIcon className="h-4 w-4" aria-hidden="true" />
          返回前台
        </Link>
      </div>
      <nav aria-label="后台导航" className="overflow-auto p-2 lg:p-4">
        <ul className="grid grid-cols-[1fr_1fr_1fr_auto] gap-1 lg:grid-cols-1 lg:gap-2">
          {navigation.map((item) => (
            <li key={item.name}>
              <Link
                prefetch={false}
                href={`/admin${item.href}`}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={clsxm(
                  'flex flex-col items-center gap-x-3 rounded-lg px-2 py-2 text-xs font-medium transition-colors sm:flex-row sm:justify-center sm:text-sm lg:justify-start lg:px-3 lg:py-2.5',
                  isActive(item.href)
                    ? 'bg-[var(--tint)] text-[var(--link)]'
                    : 'text-[var(--ink)] hover:bg-[var(--hover)]'
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
