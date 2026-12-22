'use client'

import { type PortableTextComponentProps } from '@portabletext/react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowRight, Star, Tag } from 'lucide-react'
import React from 'react'

import { ClientOnly } from '~/components/ClientOnly'
import { Commentable } from '~/components/Commentable'
import { useCopy } from '~/components/Language'
import { PortableTextPreview } from '~/components/portable-text/PortableTextPreview'

export function PortableTextProduct({
  value,
}: PortableTextComponentProps<{
  _key: string
  image: {
    _type: string
    asset: {
      _ref: string
      _type: string
    }
  }
  link: string | undefined
  title: string
  description: string
  discount: string
  rating: number
  actionTitle: string
}>) {
  const t = useCopy()

  const [isZoomed, setIsZoomed] = React.useState(false)

  const imageRef = value.image?.asset?._ref
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
  const imageData = imageRef ? imageRef.split('-') : []
  const imageUrl = imageRef
    ? `https://cdn.sanity.io/images/${projectId}/${dataset}/${imageData[1]}-${imageData[2]}.${imageData[3]}`
    : ''

  const rating = value.rating || 4.5

  if (!value.link) {
    return <div className="p-4">{t('产品链接缺失')}</div>
  }

  return (
    <div
      id={`product-${value._key}`}
      data-blockid={value._key}
      className="group relative mx-auto max-w-sm pr-3 md:pr-0"
    >
      <ClientOnly>
        <Commentable className="z-30" blockId={value._key} />
      </ClientOnly>

      <Dialog.Root open={isZoomed} onOpenChange={setIsZoomed}>
        <AnimatePresence>
          {!isZoomed && (
            <m.div
              className="flex flex-col gap-2"
              layoutId={`image_${value._key}`}
            >
              <div className="not-prose os-card media-frame">
                {imageUrl && (
                  <Dialog.Trigger className="block w-full">
                    {/* 图片部分 */}
                    <img
                      src={imageUrl}
                      className="frame-image relative z-20 w-full cursor-zoom-in"
                      alt={value.title}
                    />
                  </Dialog.Trigger>
                )}

                <div className="px-2">
                  {/* 标题和星级评分在同一行 */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xl font-semibold text-[var(--ink)]">
                      {value.title}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const isHalf = rating - i > 0 && rating - i < 1
                        const isFull = rating - i >= 1
                        return isFull ? (
                          <Star
                            key={i}
                            className="h-4 w-4 fill-yellow-400 text-yellow-400"
                          />
                        ) : isHalf ? (
                          <div key={i} className="relative">
                            <Star className="h-4 w-4 text-yellow-400" />
                            <div className="absolute inset-0 w-[50%] overflow-hidden">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            </div>
                          </div>
                        ) : (
                          <Star key={i} className="h-4 w-4 text-yellow-400" />
                        )
                      })}
                    </div>
                  </div>

                  {/* 标签信息 */}
                  {value.discount && (
                    <div className="mt-1 flex items-center gap-1 text-xs text-[var(--red)]">
                      <Tag className="h-3 w-3" />
                      {value.discount}
                    </div>
                  )}

                  {/* 描述文字 */}
                  {value.description && (
                    <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                      {value.description}
                    </p>
                  )}
                </div>
                {/* 按钮 */}
                <a
                  href={value.link}
                  target="_blank"
                  className="os-button os-primary frame-action mt-4 flex w-full items-center justify-center gap-1 py-2 text-sm"
                >
                  {value.actionTitle || t('查看详情')}
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </m.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isZoomed && (
            <PortableTextPreview
              title={value.title || t('产品预览')}
              layoutId={`image_${value._key}`}
            >
              <img
                src={imageUrl}
                className="mx-auto max-h-[calc(95dvh-4rem)] w-auto rounded-lg object-contain"
                alt={value.title}
              />
            </PortableTextPreview>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  )
}
