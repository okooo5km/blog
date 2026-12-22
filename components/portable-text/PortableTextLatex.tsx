'use client'

import { type PortableTextComponentProps } from '@portabletext/react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, m } from 'framer-motion'
import React from 'react'

import { ClientOnly } from '~/components/ClientOnly'
import { Commentable } from '~/components/Commentable'
import { useCopy } from '~/components/Language'
import { Latex } from '~/components/Latex'
import { PortableTextPreview } from '~/components/portable-text/PortableTextPreview'

export function PortableTextLatex({
  value,
}: PortableTextComponentProps<{
  _key: string
  _type: string
  body?: string
}>) {
  const t = useCopy()

  const [isZoomed, setIsZoomed] = React.useState(false)

  return (
    <div data-blockid={value._key} className="group relative pr-3 md:pr-0">
      <ClientOnly>
        <Commentable className="z-30" blockId={value._key} />
      </ClientOnly>

      <Dialog.Root open={isZoomed} onOpenChange={setIsZoomed}>
        <AnimatePresence>
          {!isZoomed && (
            <div>
              <m.div className="relative">
                <Dialog.Trigger className="w-full cursor-zoom-in">
                  <div className="os-panel py-1">
                    <Latex body={value.body ?? ''} displayMode />
                  </div>
                </Dialog.Trigger>
              </m.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isZoomed && (
            <PortableTextPreview title={t('公式预览')}>
              <div className="os-card px-4 py-6 text-[var(--ink)]">
                <Latex body={value.body ?? ''} displayMode />
              </div>
            </PortableTextPreview>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  )
}
