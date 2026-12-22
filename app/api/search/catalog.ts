import { kvKeys } from '~/config/kv'
import { categoryName, type SearchPost } from '~/lib/blog-search'
import type { Locale } from '~/lib/locale'
import { storage } from '~/lib/storage'
import { client } from '~/sanity/lib/client'
import { publicSearchPosts, summary, withTranslation } from '~/sanity/queries'

export async function catalog(locale: Locale) {
  const posts = await client.fetch<Omit<SearchPost, 'views'>[]>(
    `${publicSearchPosts} | order(publishedAt desc, _id asc)${withTranslation}{${summary}}`,
    { english: locale === 'en' },
    { next: { revalidate: 300 } }
  )
  const views = await storage.postViews().catch(() => new Map<string, number>())
  return Response.json(
    posts.map((p) => ({
      ...p,
      categoryLabels:
        locale === 'en'
          ? p.categories?.map((category, index) =>
              categoryName(category, p.categoryLabels?.[index])
            )
          : undefined,
      categories: p.categories?.filter(Boolean) ?? [],
      tags: p.tags?.map((t) => t.trim()).filter(Boolean) ?? [],
      views: views.get(kvKeys.postViews(p._id)) ?? 0,
    }))
  )
}
