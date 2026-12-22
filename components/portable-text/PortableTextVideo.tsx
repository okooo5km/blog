'use client'

import { type PortableTextComponentProps } from '@portabletext/react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence } from 'framer-motion'
import { Maximize2 } from 'lucide-react'
import React from 'react'

import { ClientOnly } from '~/components/ClientOnly'
import { Commentable } from '~/components/Commentable'
import { useCopy } from '~/components/Language'
import { PortableTextPreview } from '~/components/portable-text/PortableTextPreview'

export function PortableTextVideo({
  value,
}: PortableTextComponentProps<{
  _key: string
  url: string | undefined
  title: string
  source: string
}>) {
  const t = useCopy()

  const [isZoomed, setIsZoomed] = React.useState(false)

  const hasLabel = React.useMemo(
    () => typeof value.title === 'string' && value.title.length > 0,
    [value.title]
  )

  if (!value.url) {
    return <div className="p-4">{t('视频地址缺失')}</div>
  }

  const videoUrl =
    value.source === 'bilibili'
      ? `${value.url}${value.url.includes('?') ? '&' : '?'}autoplay=0`
      : value.url

  return (
    <div data-blockid={value._key} className="group relative pr-3 md:pr-0">
      <ClientOnly>
        <Commentable className="z-30" blockId={value._key} />
      </ClientOnly>

      <Dialog.Root open={isZoomed} onOpenChange={setIsZoomed}>
        <div className="not-prose os-panel w-full p-2">
          <div className="relative aspect-video">
            {!isZoomed && (
              <iframe
                loading="lazy"
                className="absolute inset-0 h-full w-full rounded-md"
                src={videoUrl}
                title={value.title || t('视频')}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            )}
          </div>
          <div className="mt-2 flex items-center gap-2">
            {hasLabel && (
              <span className="text-xs text-[var(--muted)]">{value.title}</span>
            )}
            <Dialog.Trigger
              className="icon-link ml-auto shrink-0 p-1.5"
              aria-label={t('放大视频')}
            >
              <Maximize2 className="h-4 w-4" />
            </Dialog.Trigger>
          </div>
        </div>
        <AnimatePresence>
          {isZoomed && (
            <PortableTextPreview title={value.title || t('视频预览')}>
              <iframe
                loading="lazy"
                className="mx-auto aspect-video max-h-[calc(95dvh-4rem)] w-full rounded-lg"
                src={videoUrl}
                title={value.title || t('视频')}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </PortableTextPreview>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  )
}
