'use client'

import { type PortableTextComponentProps } from '@portabletext/react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, m } from 'framer-motion'
import React from 'react'

import { ClientOnly } from '~/components/ClientOnly'
import { Commentable } from '~/components/Commentable'
import { useCopy } from '~/components/Language'
import { PortableTextPreview } from '~/components/portable-text/PortableTextPreview'
import { clsxm } from '~/lib/cn'

export function PortableTextOtherImage({
  value,
}: PortableTextComponentProps<{
  _key: string
  url: string | undefined
  label?: string
}>) {
  const t = useCopy()

  const [isZoomed, setIsZoomed] = React.useState(false)
  const hasLabel = React.useMemo(
    () => typeof value.label === 'string' && value.label.length > 0,
    [value.label]
  )

  if (!value.url) {
    return <div className="p-4">{t('图片地址缺失')}</div>
  }

  return (
    <div data-blockid={value._key} className="group relative pr-3 md:pr-0">
      <ClientOnly>
        <Commentable className="z-30" blockId={value._key} />
      </ClientOnly>

      <Dialog.Root open={isZoomed} onOpenChange={setIsZoomed}>
        <AnimatePresence>
          {!isZoomed && (
            <div
              className={clsxm(
                'not-prose',
                hasLabel && 'os-card media-frame mx-auto w-fit max-w-full'
              )}
            >
              <m.div className="relative" layoutId={`image_${value._key}`}>
                <Dialog.Trigger
                  className="mx-auto block max-w-full"
                  aria-label={value.label || t('图片预览')}
                >
                  <img
                    src={value.url}
                    className={clsxm(
                      'relative z-20 cursor-zoom-in',
                      hasLabel
                        ? 'frame-image'
                        : 'rounded-lg ring-1 ring-[var(--rim)]'
                    )}
                    alt={value.label || ''}
                  />
                </Dialog.Trigger>
              </m.div>
              {hasLabel && (
                <span className="mt-2 block text-center text-xs text-[var(--muted)]">
                  {value.label}
                </span>
              )}
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isZoomed && (
            <PortableTextPreview
              title={value.label || t('图片预览')}
              layoutId={`image_${value._key}`}
            >
              <img
                src={value.url}
                className="mx-auto max-h-[calc(95dvh-4rem)] w-auto rounded-lg object-contain"
                alt={value.label || ''}
              />
            </PortableTextPreview>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  )
}
