'use client'

import { m } from 'framer-motion'
import dynamic from 'next/dynamic'
import Link from 'next/link'

import { MotionProvider } from '~/components/MotionProvider'

const NotFoundScene = dynamic(() => import('~/app/NotFoundScene'), {
  ssr: false,
})

export default function NotFoundPage() {
  return (
    <MotionProvider>
      <main className="h-screen">
        <div className="absolute inset-0 h-full w-full">
          <NotFoundScene />
        </div>

        <div className="pointer-events-none absolute inset-0 flex h-full w-full flex-col items-center justify-center">
          <m.h1
            className="pointer-events-none select-none text-[35vmin] font-bold text-white mix-blend-overlay"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            404
          </m.h1>
          <Link
            href="/"
            className="pointer-events-auto select-none text-xl font-bold text-white mix-blend-difference hover:underline"
          >
            返回主页
          </Link>
        </div>
      </main>
    </MotionProvider>
  )
}
