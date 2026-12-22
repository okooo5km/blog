'use client'

import Image from 'next/image'

import { Highlight } from '~/app/(main)/search/Highlight'
import { CursorClickIcon, HourglassIcon, ScriptIcon } from '~/assets'
import { useCopy, useEnglish } from '~/components/Language'
import { NavigationLink as Link } from '~/components/links/NavigationLink'
import { categoryName } from '~/lib/blog-search'
import { formatPostDate } from '~/lib/date'
import { prettifyNumber } from '~/lib/math'
import { type Post } from '~/sanity/schemas/post'

export function BlogPostCard({
  post,
  views,
  archive = false,
  priority = false,
  query,
  excerpt,
}: {
  post: Pick<
    Post,
    | 'title'
    | 'language'
    | 'categoryLabels'
    | 'slug'
    | 'mainImage'
    | 'publishedAt'
    | 'categories'
    | 'readingTime'
  >
  query?: string
  excerpt?: string
  views: number
  archive?: boolean
  priority?: boolean
}) {
  const t = useCopy()
  const en = useEnglish()

  const { title, slug, mainImage, publishedAt, categories, readingTime } = post
  const { url, lqip } = mainImage.asset

  return (
    <Link
      href={`/blog/${encodeURIComponent(slug)}`}
      className={`os-card media-frame post-card interactive-card ${archive ? 'post-archive' : 'post-row'}`}
      title={title}
    >
      <div className="post-cover frame-image">
        <Image
          src={url}
          alt=""
          className="object-cover object-center"
          placeholder={lqip ? 'blur' : 'empty'}
          blurDataURL={lqip}
          fill
          priority={priority}
          sizes={
            archive
              ? '(min-width: 1024px) 480px, (min-width: 800px) 652px, 100vw'
              : '(max-width: 640px) 39vw, 280px'
          }
        />
      </div>
      <div
        className={
          archive
            ? 'flex min-w-0 flex-1 flex-col px-2.5 pb-3 pt-4 sm:px-3 sm:pt-5'
            : 'min-w-0 self-center pr-1 sm:pr-2'
        }
      >
        <h2
          lang={post.language === 'en' ? 'en' : 'zh-CN'}
          className="text-pretty break-words font-semibold text-[var(--ink)] transition-colors"
        >
          {en && post.language === 'zh' && (
            <span
              lang="zh-CN"
              className="mr-2 inline-block rounded bg-[var(--console)] px-1.5 py-0.5 align-middle text-xs font-normal text-[var(--muted)]"
            >
              中文
            </span>
          )}
          <Highlight text={title} query={query} />
        </h2>
        {excerpt && (
          <p className="mt-2 truncate text-sm text-[var(--muted)]">
            <Highlight text={excerpt} query={query} />
          </p>
        )}
        <div className="post-meta flex items-center gap-x-3 gap-y-1 text-xs leading-5 text-[var(--muted)]">
          <time dateTime={publishedAt}>
            <span className="sr-only">{t('发布时间')}</span>
            {formatPostDate(publishedAt, en)}
          </time>
          {categories?.length > 0 && (
            <span className="post-detail min-w-0 items-center gap-1">
              <ScriptIcon />
              <span className="sr-only">{t('分类')}</span>
              <span
                className={
                  archive
                    ? 'whitespace-normal [overflow-wrap:anywhere]'
                    : 'truncate'
                }
              >
                {categories
                  .map((name, i) =>
                    en ? categoryName(name, post.categoryLabels?.[i]) : name
                  )
                  .join(', ')}
              </span>
            </span>
          )}
          <span className="post-metrics inline-flex items-center gap-x-[inherit]">
            <span className="post-detail items-center gap-1 tabular-nums">
              <CursorClickIcon />
              <span className="sr-only">{t('阅读量')}</span>
              {prettifyNumber(views, !en)}
            </span>
            <span className="inline-flex items-center gap-1">
              <HourglassIcon />
              <span className="sr-only">{t('阅读时长')}</span>
              {Math.max(1, Math.round(readingTime))}
              {en ? ' min' : ' 分钟'}
            </span>
          </span>
        </div>
      </div>
    </Link>
  )
}
