import type { ResolvingMetadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { PageHeading } from '~/app/(main)/PageHeading'
import { BlogExplorer } from '~/app/(main)/search/BlogExplorer'
import { SocialLink } from '~/components/links/SocialLink'
import { Container } from '~/components/ui/Container'
import type { Locale } from '~/lib/locale'
import { shareMetadata } from '~/lib/share-metadata'
import { getAllLatestBlogPostSlugs } from '~/sanity/queries'

import { BlogPagination } from './BlogPagination'
import { BlogPosts } from './BlogPosts'

const intro = (locale: Locale) =>
  locale === 'en'
    ? 'Notes on writing code and building products.'
    : '写代码、做产品时的笔记。'

export async function getBlogMetadata(
  page?: string,
  parent?: ResolvingMetadata,
  locale: Locale = 'zh'
) {
  const url = page ? `/blog/page/${page}` : '/blog'
  const description = intro(locale)
  const title =
    locale === 'en'
      ? page
        ? `Blog · Page ${page}`
        : 'Notes on development, tools, and indie apps'
      : page
        ? `我的博客 · 第 ${page} 页`
        : '技术、工具与独立开发笔记'
  return {
    title,
    description,
    ...(await shareMetadata(
      'blog',
      url,
      page ? title : locale === 'en' ? 'Shili’s blog' : '十里的博客',
      description,
      parent,
      locale
    )),
  }
}

export const BLOG_PAGE_SIZE = 12

export async function BlogArchive({
  page = 1,
  locale = 'zh',
}: {
  page?: number
  locale?: Locale
}) {
  const total = (await getAllLatestBlogPostSlugs()).length
  const pages = Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE))
  if (page > pages) notFound()
  const archive = (
    <>
      <div className="mt-6 grid auto-rows-fr grid-cols-1 gap-6 lg:grid-cols-2">
        <BlogPosts
          locale={locale}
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
      <PageHeading
        title={locale === 'en' ? 'Blog' : '博客'}
        description={intro(locale)}
        icon="blog"
      >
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
