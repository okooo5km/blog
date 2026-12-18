import Image from 'next/image'

import { Highlight } from '~/app/(main)/search/Highlight'
import { CursorClickIcon, HourglassIcon, ScriptIcon } from '~/assets'
import { NavigationLink as Link } from '~/components/links/NavigationLink'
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
  const { title, slug, mainImage, publishedAt, categories, readingTime } = post
  const { url, lqip } = mainImage.asset

  return (
    <Link
      href={`/blog/${slug}`}
      className={`os-card media-frame post-card interactive-card group ${archive ? 'post-archive' : 'post-row'}`}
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
        <h2 className="text-pretty break-words font-semibold text-[var(--ink)] transition-colors group-hover:text-[var(--link)]">
          <Highlight text={title} query={query} />
        </h2>
        {excerpt && (
          <p className="mt-2 truncate text-sm text-[var(--muted)]">
            <Highlight text={excerpt} query={query} />
          </p>
        )}
        <div className="post-meta flex items-center gap-x-3 gap-y-1 text-xs leading-5 text-[var(--muted)]">
          <time dateTime={publishedAt}>
            <span className="sr-only">发布时间</span>
            {formatPostDate(publishedAt)}
          </time>
          {categories?.length > 0 && (
            <span className="post-detail min-w-0 items-center gap-1">
              <ScriptIcon />
              <span className="sr-only">分类</span>
              <span
                className={
                  archive
                    ? 'whitespace-normal [overflow-wrap:anywhere]'
                    : 'truncate'
                }
              >
                {categories.join(', ')}
              </span>
            </span>
          )}
          <span className="post-metrics inline-flex items-center gap-x-[inherit]">
            <span className="post-detail items-center gap-1 tabular-nums">
              <CursorClickIcon />
              <span className="sr-only">阅读量</span>
              {prettifyNumber(views, true)}
            </span>
            <span className="inline-flex items-center gap-1">
              <HourglassIcon />
              <span className="sr-only">阅读时长</span>
              {readingTime.toFixed(0)} 分钟
            </span>
          </span>
        </div>
      </div>
    </Link>
  )
}
