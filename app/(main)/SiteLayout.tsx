import './blog/[slug]/blog.css'

import { Suspense } from 'react'

import { Footer } from '~/app/(main)/Footer'
import { Header } from '~/app/(main)/Header'
import Document from '~/app/Document'
import { QueryProvider } from '~/app/QueryProvider'
import { ClerkHost } from '~/components/clerk/ClerkHost'
import { LanguageProvider } from '~/components/Language'
import { MotionProvider } from '~/components/MotionProvider'
import type { Locale } from '~/lib/locale'

export default function SiteLayout({
  children,
  locale,
}: {
  locale: Locale
  children: React.ReactNode
}) {
  return (
    <Document locale={locale}>
      <LanguageProvider locale={locale}>
        <MotionProvider>
          <QueryProvider>
            <div className="relative flex min-h-dvh shrink-0 flex-col">
              <Header />
              <main className="route-content flex-1">{children}</main>
              <Suspense>
                <Footer year={new Date().getFullYear()} />
              </Suspense>
            </div>
            <ClerkHost />
          </QueryProvider>
        </MotionProvider>
      </LanguageProvider>
    </Document>
  )
}
