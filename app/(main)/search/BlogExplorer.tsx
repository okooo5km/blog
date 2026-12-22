'use client'

import { Search, X } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { type ReactNode, useMemo, useRef, useState } from 'react'

import { BlogPagination } from '~/app/(main)/blog/BlogPagination'
import { BlogPostCard } from '~/app/(main)/blog/BlogPostCard'
import { useCopy, useEnglish } from '~/components/Language'
import {
  catalogLabels,
  categoryName,
  type Filters,
  postCount,
} from '~/lib/blog-search'

import { featured, FilterMenu } from './FilterMenu'
import styles from './search.module.css'
import { useSearch } from './useSearch'

export function BlogExplorer({
  children,
  pageSize,
}: {
  children: ReactNode
  pageSize: number
}) {
  const t = useCopy()
  const en = useEnglish()

  const params = useSearchParams()
  const q = (params.get('q') ?? '').slice(0, 100)
  const category = (params.get('category') ?? '').slice(0, 80)
  const tag = (params.get('tag') ?? '').slice(0, 36)
  const active = !!(q.trim() || category || tag)
  const [browse, setBrowse] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const filters = { q, category, tag }
  const { catalog, results, loading, failed, retry } = useSearch(
    filters,
    active || browse
  )
  const categoryLabels = useMemo(() => catalogLabels(catalog), [catalog])
  const pages = Math.max(1, Math.ceil(results.length / pageSize))
  const page = Math.max(
    1,
    Math.min(pages, Math.floor(Number(params.get('page')) || 1))
  )
  const [draft, setDraft] = useState(q)
  // Keep spaces and intermediate IME text while URL changes stay navigable.
  const [lastQuery, setLastQuery] = useState(q)
  if (lastQuery !== q) {
    setLastQuery(q)
    if (q !== draft.trim()) setDraft(q)
  }
  function update(patch: Filters, replace = false) {
    const url = new URL(window.location.href)
    for (const [name, value] of Object.entries(patch)) {
      if (value?.trim()) url.searchParams.set(name, value.trim())
      else url.searchParams.delete(name)
    }
    url.searchParams.delete('page')
    if (url.href === window.location.href) return
    if (replace) window.history.replaceState(null, '', url)
    else window.history.pushState(null, '', url)
  }
  function clear() {
    setDraft('')
    update({ category: '', q: '', tag: '' })
  }
  const menu = {
    posts: catalog,
    failed: failed && !catalog,
    retry,
    onOpen: () => setBrowse(true),
  }
  return (
    <div className="mt-7 sm:mt-8">
      <div className="os-field flex items-center gap-3 px-4">
        <Search
          size={19}
          strokeWidth={1.8}
          className="shrink-0 text-[var(--muted)]"
          aria-hidden
        />
        <input
          aria-label={t('搜索博客文章')}
          placeholder={t('搜索文章…')}
          maxLength={100}
          ref={input}
          value={draft}
          className="h-12 min-w-0 flex-1 bg-transparent text-base placeholder:text-[var(--muted)] focus-visible:!outline-none"
          onChange={(e) => {
            setDraft(e.target.value)
            if (!(e.nativeEvent as InputEvent).isComposing)
              update({ q: e.target.value }, !!q)
          }}
          onCompositionEnd={(e) => update({ q: e.currentTarget.value }, !!q)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Escape') {
              setDraft('')
              update({ q: '' })
            }
            if (e.key === 'Enter') input.current?.blur()
          }}
        />
        {draft ? (
          <button
            type="button"
            aria-label={t('清空搜索')}
            className="icon-link -mr-2 grid size-10 place-items-center"
            onClick={() => {
              setDraft('')
              update({ q: '' })
              input.current?.focus()
            }}
          >
            <X size={18} />
          </button>
        ) : (
          <kbd className="hidden select-none text-sm text-[var(--muted)] sm:block">
            ⌘ K
          </kbd>
        )}
      </div>
      <div className="mt-3 flex items-center gap-3 sm:mt-4 sm:gap-6">
        <nav aria-label={t('文章分类')} className={styles.scroller}>
          {['', ...featured].map((name) => (
            <button
              key={name}
              type="button"
              className={styles.choice}
              aria-pressed={name === category}
              data-active={name === category}
              onClick={() => update({ category: name })}
            >
              {name
                ? en
                  ? categoryName(name, categoryLabels.get(name))
                  : name
                : en
                  ? 'All'
                  : '全部'}
            </button>
          ))}
        </nav>
        <FilterMenu
          {...menu}
          label="分类"
          value={category}
          onSelect={(category) => update({ category })}
        />
        <span className="h-4 w-px shrink-0 bg-[var(--edge)]" />
        <FilterMenu
          {...menu}
          label="标签"
          value={tag}
          onSelect={(tag) => update({ tag })}
        />
      </div>
      {active ? (
        <section className="mt-4" aria-label={t('筛选结果')}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--muted)]">
            <span role="status">
              {failed
                ? t('加载失败')
                : loading
                  ? t('正在搜索…')
                  : en
                    ? postCount(results.length)
                    : results.length + ' 篇文章'}
            </span>
            {category && (
              <button
                type="button"
                className={styles.remove}
                onClick={() => update({ category: '' })}
              >
                {en
                  ? categoryName(category, categoryLabels.get(category))
                  : category}
                <X size={14} />
              </button>
            )}
            {tag && (
              <button
                type="button"
                className={styles.remove}
                onClick={() => update({ tag: '' })}
              >
                #{tag}
                <X size={14} />
              </button>
            )}
            <button
              type="button"
              className="icon-link ml-auto min-h-9"
              onClick={clear}
            >
              {t('清除筛选')}
            </button>
          </div>
          {failed ? (
            <button
              className="mx-auto my-12 block text-[var(--link)]"
              onClick={retry}
            >
              {t('重新加载')}
            </button>
          ) : loading ? (
            <div className="min-h-[45vh]" />
          ) : results.length ? (
            <div className="mt-4 grid grid-cols-1 gap-6 lg:auto-rows-fr lg:grid-cols-2">
              {results
                .slice((page - 1) * pageSize, page * pageSize)
                .map(({ post, excerpt }) => (
                  <BlogPostCard
                    key={post._id}
                    archive
                    post={post}
                    views={post.views}
                    query={q}
                    excerpt={excerpt}
                  />
                ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="font-medium">{t('没有找到匹配的文章')}</p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                {t('换个关键词，或减少筛选条件。')}
              </p>
            </div>
          )}
          {!failed && !loading && (
            <BlogPagination page={page} pages={pages} filters={filters} />
          )}
        </section>
      ) : (
        children
      )}
    </div>
  )
}
