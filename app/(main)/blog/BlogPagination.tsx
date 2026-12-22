'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'

import { useCopy, useEnglish } from '~/components/Language'
import { NavigationLink as Link } from '~/components/links/NavigationLink'
import { blogHref, type Filters } from '~/lib/blog-search'
import { clsxm } from '~/lib/cn'

type PageItem = number | 'gap-start' | 'gap-end'

function getPageHref(page: number, filters?: Filters) {
  if (filters) return blogHref(filters, page)
  return page === 1 ? '/blog' : `/blog/page/${page}`
}

// 始终保留首页、末页和当前页左右各 siblings 页，其余用省略号折叠。
// 只隔了一页时直接显示那一页，省略号不比数字更短。
function getPageItems(
  page: number,
  pages: number,
  siblings: number
): PageItem[] {
  const anchors = [
    ...new Set([
      1,
      ...Array.from(
        { length: siblings * 2 + 1 },
        (_, i) => page - siblings + i
      ),
      pages,
    ]),
  ]
    .filter((p) => p >= 1 && p <= pages)
    .sort((a, b) => a - b)

  const items: PageItem[] = []
  anchors.forEach((p, i) => {
    const prev = anchors[i - 1]
    if (prev !== undefined) {
      if (p - prev === 2) items.push(prev + 1)
      else if (p - prev > 2) items.push(p <= page ? 'gap-start' : 'gap-end')
    }
    items.push(p)
  })
  return items
}

function PageList({
  items,
  page,
  className,
  filters,
}: {
  filters?: Filters
  items: PageItem[]
  page: number
  className?: string
}) {
  const en = useEnglish()

  return (
    <ol className={clsxm('items-center gap-1 min-[375px]:gap-2', className)}>
      {items.map((item) => {
        if (typeof item !== 'number') {
          return (
            <li
              key={item}
              aria-hidden="true"
              className="inline-flex h-9 w-5 items-center justify-center text-sm text-[var(--muted)] sm:h-10 sm:w-8"
            >
              ···
            </li>
          )
        }

        return (
          <li key={item}>
            {item === page ? (
              <span aria-current="page" className={itemBase}>
                {item}
              </span>
            ) : (
              <Link
                href={getPageHref(item, filters)}
                aria-label={en ? `Page ${item}` : `第 ${item} 页`}
                className={itemBase}
              >
                {item}
              </Link>
            )}
          </li>
        )
      })}
    </ol>
  )
}

const itemBase =
  'os-button page-key inline-flex h-9 min-w-9 select-none items-center justify-center px-1 text-sm tabular-nums min-[375px]:h-10 min-[375px]:min-w-10 sm:h-11 sm:min-w-11'

export function BlogPagination({
  page,
  pages,
  filters,
}: {
  filters?: Filters
  page: number
  pages: number
}) {
  const t = useCopy()
  const en = useEnglish()

  if (pages <= 1) return null

  const hasPrev = page > 1
  const hasNext = page < pages

  return (
    <nav
      aria-label={t('文章分页')}
      className="mt-10 flex flex-col items-center gap-4 sm:mt-12"
    >
      <div className="flex items-center gap-1 min-[375px]:gap-2">
        {hasPrev ? (
          <Link
            href={getPageHref(page - 1, filters)}
            rel="prev"
            aria-label={t('上一页')}
            title={t('上一页')}
            className={clsxm(itemBase, 'mr-1 sm:mr-2')}
          >
            <ChevronLeft
              aria-hidden="true"
              className="h-4 w-4"
              strokeWidth={2.25}
            />
          </Link>
        ) : (
          <span
            aria-hidden="true"
            className={clsxm(
              itemBase,
              'pointer-events-none mr-1 opacity-50 sm:mr-2'
            )}
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.25} />
          </span>
        )}

        {/* 窄屏只留首页、末页和当前页，避免一行放不下 */}
        <PageList
          filters={filters}
          items={getPageItems(page, pages, 0)}
          page={page}
          className="flex sm:hidden"
        />
        <PageList
          filters={filters}
          items={getPageItems(page, pages, 1)}
          page={page}
          className="hidden sm:flex"
        />

        {hasNext ? (
          <Link
            href={getPageHref(page + 1, filters)}
            rel="next"
            aria-label={t('下一页')}
            title={t('下一页')}
            className={clsxm(itemBase, 'ml-1 sm:ml-2')}
          >
            <ChevronRight
              aria-hidden="true"
              className="h-4 w-4"
              strokeWidth={2.25}
            />
          </Link>
        ) : (
          <span
            aria-hidden="true"
            className={clsxm(
              itemBase,
              'pointer-events-none ml-1 opacity-50 sm:ml-2'
            )}
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2.25} />
          </span>
        )}
      </div>
      <p className="text-xs text-[var(--muted)]">
        {en ? `Page ${page} of ${pages}` : `第 ${page} / ${pages} 页`}
      </p>
    </nav>
  )
}
