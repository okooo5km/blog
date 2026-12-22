import { kvKeys } from '~/config/kv'
import type { Locale } from '~/lib/locale'
import { getPostStatistics } from '~/lib/post-statistics'
import { getLatestBlogPosts } from '~/sanity/queries'

import { BlogPostCard } from './BlogPostCard'

export async function BlogPosts({
  locale,
  archive = false,
  limit = 5,
  offset = 0,
  prioritizeFirst = false,
}: {
  locale: Locale
  archive?: boolean
  limit?: number
  offset?: number
  /** 仅在文章列表首屏（前两张卡片位于折叠线以上）时开启，首页不要开启 */
  prioritizeFirst?: boolean
}) {
  const posts = await getLatestBlogPosts({ limit, offset, locale })

  if (!posts?.length) {
    return (
      <strong className="block p-5">
        {locale === 'en' ? 'No posts yet' : '暂无文章'}
      </strong>
    )
  }

  const postIdKeys = posts.map(({ _id }) => kvKeys.postViews(_id))

  let views: number[] = []
  try {
    views = (await getPostStatistics(postIdKeys)) as number[]
  } catch (error) {
    console.error('Post statistics unavailable', error)
  }

  return (
    <>
      {posts.map((post, idx) => (
        <BlogPostCard
          archive={archive}
          post={post}
          views={views[idx] ?? 0}
          priority={prioritizeFirst && idx < 2}
          key={post._id}
        />
      ))}
    </>
  )
}
