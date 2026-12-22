'use client'

import Image from 'next/image'
import React from 'react'

import { useCopy, useEnglish } from '~/components/Language'
import { ElegantPopover } from '~/components/ui/Popover'

import { SPONSOR_LINKS } from './Sponsor'

export function FooterSponsorLinks() {
  const t = useCopy()
  const en = useEnglish()

  return (
    <div className="flex items-center gap-3 text-[var(--muted)]">
      <span className="text-xs">{t('支持一下')}</span>
      {SPONSOR_LINKS.map(
        ({ key, label: zhLabel, cta, src, Icon, hoverClass }) => {
          const label = en
            ? { wechat: 'WeChat Pay', alipay: 'Alipay' }[key] ?? zhLabel
            : zhLabel
          return (
            <ElegantPopover
              key={key}
              contentClassName="!p-3"
              content={
                <div className="flex flex-col items-center">
                  <Image
                    src={src}
                    unoptimized
                    alt={`${label}${en ? ' QR code' : '二维码'}`}
                    width={750}
                    height={1124}
                    sizes="240px"
                    className="h-auto w-60 rounded"
                  />
                  <span className="mt-2 w-60 text-center text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {en ? 'Scan to buy me a coffee ☕️' : cta}
                  </span>
                </div>
              }
            >
              <button
                type="button"
                aria-label={label}
                className={`icon-link inline-flex h-8 w-9 items-center justify-center ${hoverClass}`}
              >
                <Icon className="h-4 w-4" />
              </button>
            </ElegantPopover>
          )
        }
      )}
    </div>
  )
}
