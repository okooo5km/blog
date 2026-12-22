'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { ArrowRight, Search, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { useCopy, useEnglish, useLocale } from '~/components/Language'
import { NavigationLink as Link } from '~/components/links/NavigationLink'
import { blogHref, postCount } from '~/lib/blog-search'
import { formatPostDate } from '~/lib/date'
import { localPath } from '~/lib/locale'

import { Highlight } from './Highlight'
import styles from './search.module.css'
import { useSearch } from './useSearch'

export function SearchDialog() {
  const t = useCopy()

  const [open, setOpen] = useState(false)
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        !e.altKey &&
        !e.isComposing &&
        e.key.toLowerCase() === 'k'
      ) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="icon-link hidden h-10 w-10 place-items-center lg:grid"
        aria-label={t('搜索文章')}
      >
        <Search size={19} strokeWidth={1.8} aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.shade} />
        <Dialog.Content
          aria-describedby={undefined}
          className={'os-popup ' + styles.dialog}
        >
          <Dialog.Title className="sr-only">{t('搜索文章')}</Dialog.Title>
          <QuickSearch close={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function QuickSearch({ close }: { close: () => void }) {
  const t = useCopy()
  const en = useEnglish()

  const [q, setQ] = useState('')
  const [active, setActive] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const locale = useLocale()
  const router = useRouter()
  const { results, loading, failed, retry } = useSearch({ q }, true)
  const items = results.slice(0, 8)
  const selected = items[active]
  const all = blogHref({ q })
  function move(delta: number) {
    if (!items.length) return
    const next =
      active < 0
        ? delta > 0
          ? 0
          : items.length - 1
        : (active + delta + items.length) % items.length
    setActive(next)
    document
      .getElementById('search-result-' + next)
      ?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <>
      <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 focus-within:border-[var(--accent)] sm:px-5">
        <Search
          size={20}
          aria-hidden
          className="shrink-0 text-[var(--muted)]"
        />
        <input
          ref={input}
          value={q}
          maxLength={100}
          placeholder={t('搜索文章…')}
          aria-label={t('搜索全部文章')}
          role="combobox"
          aria-controls="quick-results"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-activedescendant={
            selected ? 'search-result-' + active : undefined
          }
          className="h-16 min-w-0 flex-1 bg-transparent placeholder:text-[var(--muted)] focus-visible:!outline-none"
          onChange={(e) => {
            setQ(e.target.value)
            setActive(-1)
            document.getElementById('quick-results')?.scrollTo(0, 0)
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              move(e.key === 'ArrowDown' ? 1 : -1)
            } else if (e.key === 'Enter' && (selected || q.trim())) {
              e.preventDefault()
              close()
              router.push(
                localPath(
                  selected
                    ? '/blog/' + encodeURIComponent(selected.post.slug)
                    : all,
                  locale
                )
              )
            }
          }}
        />
        {q && (
          <button
            aria-label={t('清空搜索')}
            className="icon-link grid size-10 place-items-center"
            onClick={() => {
              setQ('')
              setActive(-1)
              input.current?.focus()
            }}
          >
            <X size={17} />
          </button>
        )}
        <Dialog.Close
          className="icon-link h-11 text-sm"
          aria-label={t('关闭搜索')}
        >
          {t('取消')}
        </Dialog.Close>
      </div>
      <div
        className="flex items-center justify-between px-5 pb-2 pt-4 text-xs text-[var(--muted)]"
        role="status"
      >
        {failed ? (
          <button className="text-[var(--link)]" onClick={retry}>
            {t('加载失败，点击重试')}
          </button>
        ) : loading ? (
          t('正在搜索…')
        ) : q.trim() ? (
          results.length ? (
            en ? (
              postCount(results.length)
            ) : (
              '找到 ' + results.length + ' 篇文章'
            )
          ) : (
            t('没有匹配的文章，试试其他关键词')
          )
        ) : (
          t('近期文章')
        )}
      </div>
      <div
        id="quick-results"
        role="listbox"
        aria-label={t('文章搜索结果')}
        className="min-h-0 overflow-y-auto overscroll-contain px-2 pb-2"
      >
        {items.map(({ post, excerpt }, i) => (
          <Link
            key={post._id}
            role="option"
            tabIndex={-1}
            aria-selected={i === active}
            id={'search-result-' + i}
            href={'/blog/' + encodeURIComponent(post.slug)}
            prefetch={false}
            onClick={close}
            className="block rounded-xl px-3 py-3 hover:bg-[var(--hover)] aria-selected:bg-[var(--tint)]"
          >
            <div className="flex items-center gap-3">
              <span className="line-clamp-2 flex-1 break-words text-[15px] font-medium">
                {en && post.language === 'zh' && (
                  <span
                    className="mr-2 text-xs text-[var(--muted)]"
                    lang="zh-CN"
                  >
                    中文
                  </span>
                )}
                <Highlight text={post.title} query={q} />
              </span>
              <time className="hidden shrink-0 text-xs text-[var(--muted)] sm:block">
                {formatPostDate(post.publishedAt, en)}
              </time>
            </div>
            {excerpt && (
              <p className="mt-1 truncate text-sm text-[var(--muted)]">
                <Highlight text={excerpt} query={q} />
              </p>
            )}
          </Link>
        ))}
      </div>
      <Link
        href={all}
        onClick={close}
        className="flex shrink-0 items-center justify-between border-t border-[var(--line)] px-5 py-4 text-sm text-[var(--link)]"
      >
        {q.trim() ? t('查看全部结果') : t('浏览全部文章')}
        <ArrowRight size={16} />
      </Link>
    </>
  )
}
