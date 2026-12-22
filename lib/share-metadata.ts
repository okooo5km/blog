import type { Metadata, ResolvingMetadata } from 'next'

import { alternates, type Locale, localPath } from '~/lib/locale'
import { imageBuilder } from '~/sanity/lib/image'
import { getSettings, type SharePage } from '~/sanity/queries'

export async function shareMetadata(
  page: SharePage,
  url: string,
  title: string,
  description: string,
  parent?: ResolvingMetadata,
  locale: Locale = 'zh'
): Promise<Metadata> {
  const settings = await getSettings(locale).catch((error) => {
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
          alt: (locale === 'en' ? custom.altEn : custom.alt)?.trim() || title,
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
    alternates: alternates(url, locale),
    openGraph: {
      title,
      description,
      url: localPath(url, locale),
      type: 'website',
      siteName: '5km.studio',
      locale: locale === 'en' ? 'en_US' : 'zh_CN',
      ...(images || inherited || locale === 'en'
        ? {
            images: images ??
              inherited?.openGraph?.images ?? [
                { url: '/opengraph-image.jpg', alt: title },
              ],
          }
        : {}),
    },
    twitter: {
      title,
      description,
      card: 'summary_large_image',
      site: '@okooo5km',
      creator: '@okooo5km',
      ...(images || inherited || locale === 'en'
        ? {
            images: images ??
              inherited?.twitter?.images ?? [
                { url: '/twitter-image.jpg', alt: title },
              ],
          }
        : {}),
    },
  }
}
