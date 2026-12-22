'use client'

import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import Image from 'next/image'
import React from 'react'

import { TiltedSendIcon } from '~/assets'
import { useCopy } from '~/components/Language'
import { Button } from '~/components/ui/Button'

export function Newsletter() {
  const t = useCopy()

  const reduceMotion = useReducedMotion()
  const [isQRCodeVisible, setIsQRCodeVisible] = React.useState(false)

  return (
    <div className="os-card relative px-5 py-6">
      <h2 className="flex items-center text-base font-semibold">
        <TiltedSendIcon className="h-5 w-5 flex-none text-[var(--muted)]" />
        <span className="ml-2">{t('微信公众号')}</span>
      </h2>

      <AnimatePresence initial={false} mode="wait">
        {!isQRCodeVisible ? (
          <m.div
            key="cta"
            className="mt-6 flex h-11 justify-center"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
          >
            <Button onClick={() => setIsQRCodeVisible(true)} className="w-full">
              {t('查看二维码')}
            </Button>
          </m.div>
        ) : (
          <m.div
            key="qrcode"
            className="mt-6 flex flex-col items-center overflow-hidden"
            initial={reduceMotion ? false : { opacity: 0, height: '2.75rem' }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.22, ease: [0.2, 0.75, 0.25, 1] }}
          >
            <div className="relative h-48 w-48 shrink-0 overflow-hidden rounded-lg">
              <Image
                src="/wechat-qrcode.jpg"
                unoptimized
                alt={t('微信公众号二维码')}
                fill
                className="object-contain"
              />
            </div>
            <p className="mt-3 text-center text-sm text-zinc-600 dark:text-zinc-400">
              {t('扫码关注')}
            </p>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
