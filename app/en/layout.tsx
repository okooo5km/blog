import SiteLayout from '~/app/(main)/SiteLayout'
import { baseMetadata } from '~/app/Document'
import { englishSeo } from '~/lib/seo'

export { viewport } from '~/app/Document'

export const metadata = {
  ...baseMetadata,
  title: { template: '%s | 5km', default: englishSeo.title },
  description: englishSeo.description,
  keywords: '5km, Shili, independent developer, macOS, design, indie apps',
  openGraph: {
    ...baseMetadata.openGraph,
    ...englishSeo,
    url: '/en',
    locale: 'en_US',
  },
  twitter: { ...baseMetadata.twitter, ...englishSeo },
  alternates: { types: { 'application/rss+xml': '/en/feed.xml' } },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout locale="en">{children}</SiteLayout>
}
