import { kvKeys } from '~/config/kv'
import { type SearchPost } from '~/lib/blog-search'
import { storage } from '~/lib/storage'
import { client } from '~/sanity/lib/client'
import { publicSearchPosts } from '~/sanity/queries'

export const dynamic = 'force-static'
export const revalidate = 300

export async function GET() {
  const posts = await client.fetch<Omit<SearchPost, 'views'>[]>(
    `${publicSearchPosts} | order(publishedAt desc, _id asc) {
      _id, title, "slug":slug.current, publishedAt, readingTime, description,
      "categories":categories[]->title, tags, mainImage{asset->{url}}
    }`,
    {},
    { next: { revalidate: 300 } }
  )
  const views = await storage.postViews().catch(() => new Map<string, number>())
  return Response.json(
    posts.map((p) => ({
      ...p,
      categories: p.categories?.filter(Boolean) ?? [],
      tags: p.tags?.map((t) => t.trim()).filter(Boolean) ?? [],
      views: views.get(kvKeys.postViews(p._id)) ?? 0,
    }))
  )
}
