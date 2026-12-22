'use client'
import Link from 'next/link'
import type { ComponentProps } from 'react'

import {
  AtomIcon,
  DouyinIcon,
  GitHubIcon,
  MailIcon,
  TelegramIcon,
  ThreadsIcon,
  XBrandIcon,
  XiaohongshuIcon,
  YouTubeIcon,
} from '~/assets'
import { useLocale } from '~/components/Language'
import { ElegantTooltip } from '~/components/ui/Tooltip'
import { localPath } from '~/lib/locale'

const platforms = {
  github: { icon: GitHubIcon, label: 'GitHub' },
  x: { icon: XBrandIcon, label: 'X' },
  threads: { icon: ThreadsIcon, label: 'Threads' },
  youtube: { icon: YouTubeIcon, label: 'YouTube' },
  douyin: { icon: DouyinIcon, label: '抖音' },
  xiaohongshu: { icon: XiaohongshuIcon, label: '小红书' },
  telegram: { icon: TelegramIcon, label: 'Telegram' },
  mail: { icon: MailIcon, label: '邮箱地址' },
  rss: { icon: AtomIcon, label: 'RSS 订阅' },
}

export function SocialLink({
  platform,
  ...props
}: ComponentProps<typeof Link> & { platform: keyof typeof platforms }) {
  const locale = useLocale()
  const { icon: Icon, label: original } = platforms[platform]
  const label =
    locale === 'en'
      ? {
          douyin: 'Douyin',
          xiaohongshu: 'RedNote',
          mail: 'Email',
          rss: 'RSS feed',
        }[platform] ?? original
      : original
  return (
    <ElegantTooltip content={label}>
      <Link
        className="icon-link grid h-10 w-10 shrink-0 place-items-center"
        target="_blank"
        rel="noopener noreferrer"
        prefetch={false}
        aria-label={label}
        {...props}
        href={
          typeof props.href === 'string'
            ? localPath(props.href, locale)
            : props.href
        }
      >
        <Icon
          aria-hidden
          className={platform === 'xiaohongshu' ? 'h-8 w-8' : 'h-5 w-5'}
        />
      </Link>
    </ElegantTooltip>
  )
}
