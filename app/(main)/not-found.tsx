'use client'

import { m } from 'framer-motion'
import dynamic from 'next/dynamic'

import { useCopy } from '~/components/Language'
import { NavigationLink as Link } from '~/components/links/NavigationLink'
import { MotionProvider } from '~/components/MotionProvider'

const NotFoundScene = dynamic(() => import('~/app/NotFoundScene'), {
  ssr: false,
})

export default function NotFoundPage() {
  const t = useCopy()

  return (
    <MotionProvider>
      <div className="relative grid min-h-dvh place-items-center px-4">
        <div className="os-card absolute inset-4 overflow-hidden sm:inset-10">
          <NotFoundScene />
        </div>

        <div className="pointer-events-none absolute inset-0 flex h-full w-full flex-col items-center justify-center">
          <div className="os-card flex flex-col items-center gap-4 px-9 py-7">
            <m.h1
              className="pointer-events-none select-none text-[16vmin] font-extrabold leading-none tracking-tight text-[var(--heading)]"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              404
            </m.h1>
            <Link
              href="/"
              className="os-button os-primary pointer-events-auto select-none px-6 py-2"
            >
              {t('返回主页')}
            </Link>
          </div>
        </div>
      </div>
    </MotionProvider>
  )
}
