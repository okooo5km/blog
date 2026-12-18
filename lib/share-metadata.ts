import type { Metadata, ResolvingMetadata } from 'next'

import { imageBuilder } from '~/sanity/lib/image'
import { getSettings, type SharePage } from '~/sanity/queries'

export async function shareMetadata(
  page: SharePage,
  url: string,
  title: string,
  description: string,
  parent?: ResolvingMetadata
): Promise<Metadata> {
  const settings = await getSettings().catch((error) => {
    console.warn('分享图设置读取失败，使用默认图', error)
    return null
  })
  const custom = settings?.shareImages?.[page]
  const images = custom?.asset?._ref
    ? [
        {
          url: imageBuilder
            .image(custom)
            .size(1200, 630)
            .fit('crop')
            .format('jpg')
            .url(),
          alt: custom.alt?.trim() || title,
          width: 1200,
          height: 630,
          type: 'image/jpeg',
        },
      ]
    : undefined

  // The home and paginated archive files live one segment above their pages.
  // On the other pages Next picks up the adjacent files if images is omitted.
  const inherited = await parent
  return {
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      siteName: '5km.studio',
      locale: 'zh_CN',
      ...(images || inherited
        ? { images: images ?? inherited?.openGraph?.images }
        : {}),
    },
    twitter: {
      title,
      description,
      card: 'summary_large_image',
      site: '@okooo5km',
      creator: '@okooo5km',
      ...(images || inherited
        ? { images: images ?? inherited?.twitter?.images }
        : {}),
    },
  }
}
