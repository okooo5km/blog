import RSS from 'rss'

import { englishSeo, seo } from '~/lib/seo'
import { getLatestBlogPosts } from '~/sanity/queries'

import { htmlLang, type Locale, localPath } from './locale'

export async function feedFor(locale: Locale) {
  const en = locale === 'en'
  const copy = en ? englishSeo : seo
  const base = new URL(localPath('/', locale), seo.url).href.replace(/\/$/, '')
  const feed = new RSS({
    title: copy.title,
    description: copy.description,
    site_url: base,
    feed_url: `${base}/feed.xml`,
    language: htmlLang(locale),
    image_url: `${seo.url.href}opengraph-image.jpg`,
    generator: '5km.studio',
    custom_elements: en
      ? []
      : [
          {
            follow_challenge: [
              { feedId: '59154114520141824' },
              { userId: '55790185154902016' },
            ],
          },
        ],
  })

  const data = await getLatestBlogPosts({ limit: 999, locale })
  if (!data) {
    return new Response('Not found', { status: 404 })
  }

  data.forEach((post) => {
    if (en && post.language !== 'en') return
    feed.item({
      title: post.title,
      description: post.description,
      url: `${base}/blog/${encodeURIComponent(post.slug)}`,
      guid: `${base}/blog/${encodeURIComponent(post.slug)}`, // 使用永久链接作为 guid
      date: new Date(post.publishedAt),
      enclosure: {
        url: post.mainImage.asset.url,
      },
    })
  })

  return new Response(feed.xml(), {
    headers: {
      'content-type': 'application/xml',
    },
  })
}
