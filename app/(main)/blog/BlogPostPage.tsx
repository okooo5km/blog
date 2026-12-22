'use client'

import Image from 'next/image'
import React from 'react'

import { BlogReactions } from '~/app/(main)/blog/BlogReactions'
import { ParagraphCommentsHint } from '~/app/(main)/blog/ParagraphCommentsHint'
import { Sponsor } from '~/app/(main)/Sponsor'
import {
  CalendarIcon,
  CursorClickIcon,
  HourglassIcon,
  PencilSwooshIcon,
  ScriptIcon,
  UTurnLeftIcon,
} from '~/assets'
import { ClientOnly } from '~/components/ClientOnly'
import { useCopy, useEnglish } from '~/components/Language'
import { NavigationLink as Link } from '~/components/links/NavigationLink'
import { PostPortableText } from '~/components/PostPortableText'
import { Prose } from '~/components/Prose'
import { Container } from '~/components/ui/Container'
import { blogHref, categoryName } from '~/lib/blog-search'
import { formatPostDate } from '~/lib/date'
import { prettifyNumber } from '~/lib/math'
import { useVisit } from '~/lib/visit'
import { type PostDetail } from '~/sanity/schemas/post'

import { BlogPostCard } from './BlogPostCard'
import { BlogPostTableOfContents } from './BlogPostTableOfContents'
import { CommentLink, PostComments, PostCommentsProvider } from './PostComments'

export function BlogPostPage({
  post,
  views,
  reactions,
  relatedViews,
}: {
  post: PostDetail
  views?: number
  reactions?: number[]
  relatedViews: number[]
}) {
  const t = useCopy()
  const en = useEnglish()

  const visit = useVisit()
  const currentViews = visit?.postViews ?? views
  return (
    <Container className="mt-8 sm:mt-12">
      <div className="relative flex w-full justify-center gap-5 lg:justify-between">
        <aside className="hidden w-44 shrink-0 lg:block xl:w-[200px]">
          <div className="sticky top-10 pt-14">
            <BlogPostTableOfContents headings={post.headings} />
          </div>
        </aside>
        <div className="min-w-0 max-w-[752px] flex-1 lg:ml-6 xl:ml-4">
          <Link
            href="/blog"
            aria-label={t('返回博客页面')}
            className="icon-link mb-4 flex h-10 w-10 items-center lg:absolute lg:left-0 lg:top-0 lg:mb-0"
          >
            <UTurnLeftIcon className="h-5 w-5 stroke-current" />
          </Link>
          <PostCommentsProvider
            key={post._id}
            postId={post._id}
            englishBody={post.language === 'en'}
          >
            <article
              data-postid={post._id}
              className="os-card media-frame post-page"
            >
              <header className="flex flex-col items-center border-b border-[var(--line)] pb-7 md:pb-8">
                <div className="frame-image relative mb-7 aspect-video self-stretch overflow-hidden md:mb-9">
                  <Image
                    src={post.mainImage.asset.url}
                    alt={post.title}
                    className="select-none object-cover"
                    placeholder={post.mainImage.asset.lqip ? 'blur' : 'empty'}
                    blurDataURL={post.mainImage.asset.lqip}
                    priority
                    sizes="(max-width: 768px) 100vw, 732px"
                    fill
                  />
                </div>
                <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-[var(--muted)]">
                  <Link
                    href="/"
                    rel="author"
                    className="shrink-0 font-semibold text-[var(--link)] hover:underline"
                  >
                    {t('十里（5km）')}
                  </Link>
                  <time
                    dateTime={post.publishedAt}
                    className="flex items-center space-x-1.5"
                  >
                    <CalendarIcon />
                    <span>{formatPostDate(post.publishedAt, en)}</span>
                  </time>
                  <span className="inline-flex items-center space-x-1.5">
                    <ScriptIcon />
                    {post.categories.map((category, index) => (
                      <Link
                        key={category}
                        className="hover:text-[var(--link)]"
                        href={blogHref({ category })}
                      >
                        {en
                          ? categoryName(category, post.categoryLabels?.[index])
                          : category}
                      </Link>
                    ))}
                  </span>
                </div>
                {en && post.language !== 'en' && (
                  <p className="mt-5 w-full rounded-lg bg-[var(--console)] px-4 py-3 text-sm text-[var(--muted)]">
                    This article is currently available in Simplified Chinese
                    only.
                  </p>
                )}
                <h1
                  lang={post.language === 'en' ? 'en' : 'zh-CN'}
                  className="mt-5 w-full break-words text-2xl font-bold leading-snug tracking-tight sm:text-4xl sm:leading-snug md:mt-6"
                >
                  <span className="block text-balance">{post.title}</span>
                </h1>
                <p
                  lang={post.language === 'en' ? 'en' : 'zh-CN'}
                  className="my-5 w-full break-words text-sm leading-7 text-[var(--heading)] md:my-6 md:text-base md:leading-8"
                >
                  {post.description}
                </p>
                <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[var(--muted)]">
                  <span
                    className="inline-flex items-center space-x-1.5"
                    title={currentViews?.toString()}
                  >
                    <CursorClickIcon />
                    <span>
                      {prettifyNumber(currentViews ?? 0, !en)}
                      {en
                        ? currentViews === 1
                          ? ' view'
                          : ' views'
                        : '次点击'}
                    </span>
                  </span>

                  <span className="inline-flex items-center space-x-1.5">
                    <HourglassIcon />
                    <span>
                      {Math.max(1, Math.round(post.readingTime))}
                      {en ? ' min read' : '分钟阅读'}
                    </span>
                  </span>
                  <CommentLink />
                </div>
              </header>
              <ClientOnly>
                <ParagraphCommentsHint key={post._id} postKey={post._id} />
              </ClientOnly>
              <Prose className="mt-9 md:mt-10">
                <div lang={post.language === 'en' ? 'en' : 'zh-CN'}>
                  <PostPortableText value={post.body} />
                </div>
              </Prose>
              {!!post.tags?.length && (
                <nav
                  aria-label={t('文章标签')}
                  className="mt-9 flex flex-wrap gap-x-5 gap-y-1 border-t border-[var(--line)] pt-4"
                >
                  {post.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={blogHref({ tag })}
                      className="inline-flex min-h-9 items-center text-sm font-medium text-[var(--link)] hover:underline"
                    >
                      #{tag.trim()}
                    </Link>
                  ))}
                </nav>
              )}
            </article>
            <PostComments />
          </PostCommentsProvider>
        </div>
        <aside className="hidden w-14 shrink-0 lg:block">
          <div className="sticky top-24 flex justify-end">
            <BlogReactions
              _id={post._id}
              mood={post.mood}
              reactions={reactions}
            />
          </div>
        </aside>
      </div>

      <section className="mx-auto mt-8 max-w-md">
        <Sponsor />
      </section>

      {post.related && post.related.length > 0 ? (
        <section className="mb-8 mt-12">
          <h2 className="flex items-center px-1 text-sm font-medium text-[var(--muted)]">
            <PencilSwooshIcon className="h-5 w-5 flex-none" />
            <span className="ml-2">{t('相关文章')}</span>
          </h2>

          <div className="mt-6 grid auto-rows-fr grid-cols-1 gap-6 lg:grid-cols-2">
            {post.related.map((post, idx) => (
              <BlogPostCard
                archive
                post={post}
                views={relatedViews[idx] ?? 0}
                key={post._id}
              />
            ))}
          </div>
        </section>
      ) : null}
    </Container>
  )
}
