import { notFound } from 'next/navigation'

import { SocialLink } from '~/components/links/SocialLink'
import { Container } from '~/components/ui/Container'
import { getAllLatestBlogPostSlugs } from '~/sanity/queries'

import { BlogPagination } from './BlogPagination'
import { BlogPosts } from './BlogPosts'

const description =
  '✍️ 分享是最好的学习！我深信写作不仅能帮助自己梳理思路、加深理解，更能为他人带来启发与价值。🔍 这里主要分享技术见解，同时也会探讨设计思维、产品洞察等多元话题。🌊 期待与你在知识的海洋中相遇，共同成长。'
export const blogMetadata = {
  title: '技术、工具与独立开发笔记',
  description,
  openGraph: {
    title: '技术、工具与独立开发笔记',
    description,
  },
  twitter: {
    title: '技术、工具与独立开发笔记',
    description,
    card: 'summary_large_image',
  },
}

export const BLOG_PAGE_SIZE = 12

export async function BlogArchive({ page = 1 }: { page?: number }) {
  const total = (await getAllLatestBlogPostSlugs()).length
  const pages = Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE))
  if (page > pages) notFound()
  return (
    <Container className="mt-16 sm:mt-24">
      <header className="max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100 sm:text-5xl">
          技术、工具与独立开发笔记
        </h1>
        <p className="my-4 text-base text-zinc-600 dark:text-zinc-400">
          <span className="block text-balance">{description}</span>
        </p>
        <p className="flex items-center">
          <SocialLink href="/feed.xml" platform="rss" />
        </p>
      </header>
      <div className="mt-12 grid grid-cols-1 gap-6 sm:mt-20 lg:grid-cols-2 lg:gap-8">
        <BlogPosts
          limit={BLOG_PAGE_SIZE}
          offset={(page - 1) * BLOG_PAGE_SIZE}
          prioritizeFirst={page === 1}
        />
      </div>
      <BlogPagination page={page} pages={pages} />
    </Container>
  )
}
