'use client'

import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, m } from 'framer-motion'
import Image from 'next/image'
import React from 'react'

import { useEnglish } from '~/components/Language'
import { Tooltip } from '~/components/ui/Tooltip'

const appLabels: { [app: string]: string } = {
  slack: 'Slack',
  arc: 'Arc',
  craft: 'Craft',
  tower: 'Tower',
  vscode: 'VS Code',
  webstorm: 'WebStorm',
  linear: 'Linear',
  figma: 'Figma',
  telegram: 'Telegram',
  wechat: '微信',
  discord: 'Discord',
  cron: 'Cron',
  mail: '邮件',
  safari: 'Safari',
  music: 'Apple Music',
  finder: '访达',
  messages: '信息',
  live: 'Ableton Live',
  screenflow: 'ScreenFlow',
  resolve: 'DaVinci Resolve',
}
export function Activity() {
  const en = useEnglish()

  const { data } = useQuery<{ app: string }>({
    queryKey: ['activity'],
    queryFn: () => fetch('/api/activity').then((res) => res.json()),
    refetchInterval: 5000,
    enabled:
      typeof window === 'undefined'
        ? false
        : new URL(window.location.href).hostname === '5km.studio',
  })
  const [open, setOpen] = React.useState(false)

  if (!data) {
    return null
  }

  const { app } = data

  return (
    <Tooltip.Provider disableHoverableContent>
      <Tooltip.Root open={open} onOpenChange={setOpen}>
        <Tooltip.Trigger asChild>
          <div className="pointer-events-auto relative flex items-center">
            <m.div
              className="absolute left-1 top-1 h-6 w-6 select-none rounded-[6px] bg-[var(--tint)]"
              animate={{ opacity: [0, 0.65, 0], scale: [1, 1.4, 1] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
              }}
            />
            <Image
              width={32}
              height={32}
              src={`/apps/${app}.png`}
              alt={app}
              priority
              fetchPriority="high"
              unoptimized
              className="pointer-events-none relative select-none drop-shadow-sm"
            />
          </div>
        </Tooltip.Trigger>
        <AnimatePresence>
          {open && (
            <Tooltip.Portal forceMount>
              <Tooltip.Content asChild>
                <m.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  {en ? '5KM is using' : '5km 在使用'}{' '}
                  {en
                    ? {
                        wechat: 'WeChat',
                        mail: 'Mail',
                        finder: 'Finder',
                        messages: 'Messages',
                      }[app] ??
                      appLabels[app] ??
                      app
                    : appLabels[app] ?? app}
                </m.div>
              </Tooltip.Content>
            </Tooltip.Portal>
          )}
        </AnimatePresence>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
