'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { m } from 'framer-motion'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

import { useCopy } from '~/components/Language'

/** The same zoom surface for images, video, formulas and wide tables. */
export function PortableTextPreview({
  title,
  children,
  layoutId,
}: {
  title: string
  children: ReactNode
  layoutId?: string
}) {
  const t = useCopy()

  return (
    <Dialog.Portal forceMount>
      <Dialog.Overlay asChild>
        <m.div
          className="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Dialog.Content
            aria-describedby={undefined}
            className="relative flex max-h-[95dvh] w-full max-w-7xl flex-col items-center gap-3 outline-none"
          >
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            <Dialog.Close
              className="os-button self-end p-2"
              aria-label={t('关闭预览')}
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
            <Dialog.Close asChild>
              <m.div
                layoutId={layoutId}
                className="max-h-[calc(95dvh-4rem)] w-full overflow-auto rounded-lg"
                transition={{ duration: 0.22, ease: [0.2, 0.75, 0.25, 1] }}
              >
                {children}
              </m.div>
            </Dialog.Close>
          </Dialog.Content>
        </m.div>
      </Dialog.Overlay>
    </Dialog.Portal>
  )
}
