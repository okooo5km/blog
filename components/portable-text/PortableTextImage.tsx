'use client'

import { type PortableTextComponentProps } from '@portabletext/react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, m } from 'framer-motion'
import Image from 'next/image'
import React from 'react'

import { ClientOnly } from '~/components/ClientOnly'
import { Commentable } from '~/components/Commentable'
import { useCopy } from '~/components/Language'
import { PortableTextPreview } from '~/components/portable-text/PortableTextPreview'
import { clsxm } from '~/lib/cn'

export function PortableTextImage({
  value,
}: PortableTextComponentProps<{
  _key: string
  url: string
  dimensions: {
    width: number
    height: number
  }
  lqip?: string
  label?: string
  alt?: string
}>) {
  const t = useCopy()

  const [isZoomed, setIsZoomed] = React.useState(false)
  const hasLabel = React.useMemo(
    () => typeof value.label === 'string' && value.label.length > 0,
    [value.label]
  )

  return (
    <div data-blockid={value._key} className="group relative pr-3 md:pr-0">
      <ClientOnly>
        <Commentable className="z-30" blockId={value._key} />
      </ClientOnly>

      <Dialog.Root open={isZoomed} onOpenChange={setIsZoomed}>
        {isZoomed && (
          <div
            className="relative mx-auto max-w-full"
            style={{
              width: value.dimensions.width,
              aspectRatio: `${value.dimensions.width} / ${value.dimensions.height}`,
            }}
          />
        )}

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
                  aria-label={value.alt || value.label || t('图片预览')}
                >
                  <Image
                    src={value.url}
                    width={value.dimensions.width}
                    height={value.dimensions.height}
                    placeholder={value.lqip ? 'blur' : 'empty'}
                    blurDataURL={value.lqip}
                    className={clsxm(
                      'relative z-20 cursor-zoom-in',
                      hasLabel
                        ? 'frame-image'
                        : 'rounded-lg ring-1 ring-[var(--rim)]'
                    )}
                    alt={value.alt || ''}
                    sizes="(max-width: 768px) 100vw, 672px"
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
              title={value.alt || value.label || t('图片预览')}
              layoutId={`image_${value._key}`}
            >
              <Image
                src={value.url}
                width={value.dimensions.width}
                height={value.dimensions.height}
                placeholder={value.lqip ? 'blur' : 'empty'}
                blurDataURL={value.lqip}
                className="mx-auto max-h-[calc(95dvh-4rem)] w-auto rounded-lg object-contain"
                alt={value.alt || ''}
                unoptimized
              />
            </PortableTextPreview>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  )
}
