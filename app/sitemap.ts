import type { MetadataRoute } from 'next'

import { localPath } from '~/lib/locale'
import { seo } from '~/lib/seo'
import { getSitemapPosts } from '~/sanity/queries'

function entries(
  path: string,
  lastModified?: string,
  englishUpdatedAt?: string
): MetadataRoute.Sitemap {
  const zh = new URL(path, seo.url).href
  if (lastModified && !englishUpdatedAt) return [{ url: zh, lastModified }]
  const en = new URL(localPath(path, 'en'), seo.url).href
  const alternates = { languages: { 'zh-CN': zh, en } }
  return [
    { url: zh, lastModified, alternates },
    { url: en, lastModified: englishUpdatedAt, alternates },
  ]
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getSitemapPosts()
  return [
    ...['/', '/blog', '/projects', '/guestbook', '/ama'].flatMap((path) =>
      entries(path)
    ),
    ...posts.flatMap(({ slug, updatedAt, englishUpdatedAt }) =>
      entries('/blog/' + encodeURIComponent(slug), updatedAt, englishUpdatedAt)
    ),
  ]
}
export const revalidate = 60
