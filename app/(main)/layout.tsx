import './blog/[slug]/blog.css'

import { Suspense } from 'react'

import { Footer } from '~/app/(main)/Footer'
import { Header } from '~/app/(main)/Header'
import { QueryProvider } from '~/app/QueryProvider'
import { ClerkHost } from '~/components/clerk/ClerkHost'
import { MotionProvider } from '~/components/MotionProvider'

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <MotionProvider>
      <QueryProvider>
        <div className="relative flex min-h-dvh shrink-0 flex-col">
          <Header />
          <main className="route-content flex-1">{children}</main>
          <Suspense>
            <Footer />
          </Suspense>
        </div>
        <ClerkHost />
      </QueryProvider>
    </MotionProvider>
  )
}
