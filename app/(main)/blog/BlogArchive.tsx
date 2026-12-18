import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { PageHeading } from '~/app/(main)/PageHeading'
import { BlogExplorer } from '~/app/(main)/search/BlogExplorer'
import { SocialLink } from '~/components/links/SocialLink'
import { Container } from '~/components/ui/Container'
import { getAllLatestBlogPostSlugs } from '~/sanity/queries'

import { BlogPagination } from './BlogPagination'
import { BlogPosts } from './BlogPosts'

const description = '写代码、做产品时的笔记。'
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
  const archive = (
    <>
      <div className="mt-6 grid auto-rows-fr grid-cols-1 gap-6 lg:grid-cols-2">
        <BlogPosts
          archive
          limit={BLOG_PAGE_SIZE}
          offset={(page - 1) * BLOG_PAGE_SIZE}
          prioritizeFirst={page === 1}
        />
      </div>
      <BlogPagination page={page} pages={pages} />
    </>
  )
  return (
    <Container className="mt-10 sm:mt-16">
      <PageHeading title="博客" description={description} icon="blog">
        <SocialLink href="/feed.xml" platform="rss" />
      </PageHeading>
      <Suspense
        fallback={
          <>
            <div className="h-[134px] sm:h-[142px]" />
            {archive}
          </>
        }
      >
        <BlogExplorer pageSize={BLOG_PAGE_SIZE}>{archive}</BlogExplorer>
      </Suspense>
    </Container>
  )
}
