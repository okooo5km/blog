import { ChevronLeft, ChevronRight } from 'lucide-react'

import { NavigationLink as Link } from '~/components/links/NavigationLink'
import { clsxm } from '~/lib/cn'

type PageItem = number | 'gap-start' | 'gap-end'

function getPageHref(page: number) {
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
}: {
  items: PageItem[]
  page: number
  className?: string
}) {
  return (
    <ol className={clsxm('items-center gap-1 sm:gap-1.5', className)}>
      {items.map((item) => {
        if (typeof item !== 'number') {
          return (
            <li
              key={item}
              aria-hidden="true"
              className="inline-flex h-9 w-6 items-center justify-center text-sm text-zinc-400 dark:text-zinc-500 sm:h-10 sm:w-8"
            >
              ···
            </li>
          )
        }

        return (
          <li key={item}>
            {item === page ? (
              <span
                aria-current="page"
                className={clsxm(
                  itemBase,
                  'bg-lime-600 text-white shadow-sm shadow-lime-600/20 dark:bg-lime-400 dark:text-zinc-900'
                )}
              >
                {item}
              </span>
            ) : (
              <Link
                href={getPageHref(item)}
                aria-label={`第 ${item} 页`}
                className={clsxm(itemBase, linkStyle)}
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
  'inline-flex h-9 min-w-9 select-none items-center justify-center rounded-full px-2 text-sm font-medium tabular-nums transition sm:h-10 sm:min-w-10'
const linkStyle =
  'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100'
const arrowStyle =
  'bg-white/80 shadow-sm ring-1 ring-zinc-900/5 dark:bg-zinc-800/80 dark:ring-white/10'

export function BlogPagination({
  page,
  pages,
}: {
  page: number
  pages: number
}) {
  if (pages <= 1) return null

  const hasPrev = page > 1
  const hasNext = page < pages

  return (
    <nav
      aria-label="文章分页"
      className="mt-16 flex flex-col items-center gap-3"
    >
      <div className="flex items-center gap-1 sm:gap-1.5">
        {hasPrev ? (
          <Link
            href={getPageHref(page - 1)}
            rel="prev"
            aria-label="上一页"
            title="上一页"
            className={clsxm(itemBase, linkStyle, arrowStyle, 'mr-1 sm:mr-2')}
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
              arrowStyle,
              'mr-1 text-zinc-300 shadow-none dark:text-zinc-600 sm:mr-2'
            )}
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.25} />
          </span>
        )}

        {/* 窄屏只留首页、末页和当前页，避免一行放不下 */}
        <PageList
          items={getPageItems(page, pages, 0)}
          page={page}
          className="flex sm:hidden"
        />
        <PageList
          items={getPageItems(page, pages, 1)}
          page={page}
          className="hidden sm:flex"
        />

        {hasNext ? (
          <Link
            href={getPageHref(page + 1)}
            rel="next"
            aria-label="下一页"
            title="下一页"
            className={clsxm(itemBase, linkStyle, arrowStyle, 'ml-1 sm:ml-2')}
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
              arrowStyle,
              'ml-1 text-zinc-300 shadow-none dark:text-zinc-600 sm:ml-2'
            )}
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2.25} />
          </span>
        )}
      </div>
      <p className="text-xs text-zinc-400 dark:text-zinc-500">
        第 {page} / {pages} 页
      </p>
    </nav>
  )
}
