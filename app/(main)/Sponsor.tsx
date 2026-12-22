'use client'

import { Coffee, MessageCircle, Wallet } from 'lucide-react'
import Image from 'next/image'
import type React from 'react'

import { useCopy, useEnglish } from '~/components/Language'
import { ElegantPopover } from '~/components/ui/Popover'

export type SponsorLink = {
  key: string
  label: string
  cta: string
  src: string
  Icon: React.ElementType
  hoverClass: string
}

export const SPONSOR_LINKS: SponsorLink[] = [
  {
    key: 'bmc',
    label: 'Buy Me a Coffee',
    cta: '扫码请我喝咖啡 ☕️',
    src: '/qrcodes/bmc.jpeg',
    Icon: Coffee,
    hoverClass: 'hover:text-yellow-400',
  },
  {
    key: 'wechat',
    label: '微信支付',
    cta: '扫码请我喝咖啡 ☕️',
    src: '/qrcodes/wechatpay.jpeg',
    Icon: MessageCircle,
    hoverClass: 'hover:text-green-600 dark:hover:text-green-400',
  },
  {
    key: 'alipay',
    label: '支付宝支付',
    cta: '扫码请我喝咖啡 ☕️',
    src: '/qrcodes/alipay.jpeg',
    Icon: Wallet,
    hoverClass: 'hover:text-blue-600 dark:hover:text-blue-400',
  },
]

export function Sponsor() {
  const t = useCopy()
  const en = useEnglish()

  return (
    <div className="relative text-center">
      <h2 className="text-sm font-medium text-[var(--heading)]">
        {t('请我喝杯咖啡')}
      </h2>
      <div className="mt-4 flex items-center justify-center gap-4">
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
                      sizes="288px"
                      className="h-auto w-72 max-w-full rounded"
                    />
                    <span className="mt-2 w-72 max-w-full text-center text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {en ? 'Scan to buy me a coffee ☕️' : cta}
                    </span>
                  </div>
                }
              >
                <button
                  type="button"
                  aria-label={label}
                  className={`icon-link inline-flex h-11 w-11 items-center justify-center ${hoverClass}`}
                >
                  <Icon className="h-5 w-5" />
                </button>
              </ElegantPopover>
            )
          }
        )}
      </div>
    </div>
  )
}
