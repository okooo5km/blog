import './globals.css'
import './clerk.css'
import './prism.css'

import type { Metadata, Viewport } from 'next'

import { ThemeProvider } from '~/app/(main)/ThemeProvider'
import { sansFont } from '~/lib/font'
import { htmlLang, type Locale } from '~/lib/locale'
import { seo } from '~/lib/seo'
import { themeFallbackScript, themeScript } from '~/lib/theme-preference'

export const baseMetadata: Metadata = {
  metadataBase: seo.url,
  title: {
    template: '%s | 5km',
    default: seo.title,
  },
  description: seo.description,
  keywords:
    '5km,okooo5km,smslit,十里,田野,开发者,产品匠,设计师,细节控,创新,探索,独立创客',
  manifest: '/site.webmanifest',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: {
      default: seo.title,
      template: '%s | 5km',
    },
    description: seo.description,
    siteName: '5km studio',
    locale: 'zh_CN',
    type: 'website',
    url: 'https://5km.studio',
  },
  twitter: {
    site: '@okooo5km',
    creator: '@okooo5km',
    card: 'summary_large_image',
    title: seo.title,
    description: seo.description,
  },
  alternates: {
    types: {
      'application/rss+xml': [{ url: '/feed.xml', title: 'RSS 订阅' }],
    },
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#24262c' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
}

export default function Document({
  locale = 'zh',
  children,
}: {
  locale?: Locale
  children: React.ReactNode
}) {
  return (
    <html
      lang={htmlLang(locale)}
      data-scroll-behavior="smooth"
      className={`${sansFont.variable} m-0 h-full p-0 font-sans antialiased`}
      suppressHydrationWarning
    >
      <body className="flex h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <ThemeProvider attribute="class" enableSystem disableTransitionOnChange>
          <script dangerouslySetInnerHTML={{ __html: themeFallbackScript }} />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
