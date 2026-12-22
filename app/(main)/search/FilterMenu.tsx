'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { ChevronDown, Tags, X } from 'lucide-react'
import { useState } from 'react'

import { useCopy, useEnglish } from '~/components/Language'
import { Popover } from '~/components/ui/Popover'
import type { SearchPost } from '~/lib/blog-search'
import { catalogLabels, categoryName } from '~/lib/blog-search'

import styles from './search.module.css'

export const featured = ['AI', '独立开发', '产品', '工具', 'macOS 开发']

type Props = {
  label: '分类' | '标签'
  value?: string
  onSelect: (value: string) => void
  posts?: SearchPost[]
  failed: boolean
  retry: () => void
  onOpen: () => void
}

export function FilterMenu(props: Props) {
  const t = useCopy()
  const en = useEnglish()

  const [open, setOpen] = useState(false)
  const [mobile, setMobile] = useState(false)
  const isTag = props.label === '标签'
  const active = isTag
    ? !!props.value
    : props.value && !featured.includes(props.value)
  const trigger = (
    <button
      type="button"
      aria-label={isTag ? t('标签筛选') : t('全部分类')}
      data-active={!!active}
      className={styles.choice}
    >
      {isTag && <Tags size={16} strokeWidth={1.8} />}
      {en ? (isTag ? 'Tags' : 'More') : isTag ? '标签' : '更多'}
      <ChevronDown size={14} />
    </button>
  )
  function change(next: boolean) {
    if (next) {
      setMobile(window.matchMedia('(max-width: 639px)').matches)
      props.onOpen()
    }
    setOpen(next)
  }
  const panel = <Options {...props} close={() => setOpen(false)} />
  if (mobile)
    return (
      <Dialog.Root open={open} onOpenChange={change}>
        <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className={styles.shade} />
          <Dialog.Content
            className={'os-popup ' + styles.sheet}
            aria-describedby={undefined}
          >
            <Dialog.Title className="sr-only">
              {en
                ? isTag
                  ? 'Filter by tag'
                  : 'Filter by category'
                : props.label + '筛选'}
            </Dialog.Title>
            {panel}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    )
  return (
    <Popover.Root open={open} onOpenChange={change}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={10}
          collisionPadding={12}
          aria-label={
            en
              ? isTag
                ? 'Filter by tag'
                : 'Filter by category'
              : props.label + '筛选'
          }
          className={'!p-0 ' + styles.options}
        >
          {panel}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

function Options({
  label,
  value,
  onSelect,
  posts,
  failed,
  retry,
  close,
}: Props & { close: () => void }) {
  const t = useCopy()
  const en = useEnglish()

  const [filter, setFilter] = useState('')
  const [all, setAll] = useState(false)
  const isTag = label === '标签'
  const labels = catalogLabels(posts)
  const counts = new Map<string, number>()
  for (const post of posts ?? []) {
    for (const name of new Set((isTag ? post.tags : post.categories) ?? [])) {
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
  }
  const query = filter.toLowerCase().trim()
  const list = [...counts]
    .filter(([name]) => name.toLowerCase().includes(query))
    .sort(([a, n], [b, m]) =>
      all && !query
        ? a.localeCompare(b, en ? 'en' : 'zh-CN')
        : m - n || a.localeCompare(b, en ? 'en' : 'zh-CN')
    )
  const preview = isTag && !query && !all && list.length > 15
  return (
    <div className="flex max-h-[inherit] flex-col overflow-hidden">
      <div className="flex items-center justify-between px-5 pb-2 pt-4 text-sm">
        <span className="font-semibold">
          {preview
            ? t('常用标签')
            : en
              ? isTag
                ? 'All tags'
                : 'All categories'
              : '全部' + label}
        </span>
        <button
          type="button"
          aria-label={t('关闭筛选')}
          onClick={close}
          className="icon-link -my-2 -mr-2 grid size-10 place-items-center"
        >
          <X size={17} />
        </button>
      </div>
      {isTag && (
        <input
          className="os-field mx-4 mb-2 mt-1 shrink-0 px-3 py-2 text-base sm:text-sm"
          aria-label={t('查找标签')}
          placeholder={t('查找标签…')}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      )}
      {failed ? (
        <button
          type="button"
          onClick={retry}
          className="p-5 text-sm text-[var(--link)]"
        >
          {t('加载失败，点击重试')}
        </button>
      ) : !posts || !list.length ? (
        <p role="status" className="p-5 text-sm text-[var(--muted)]">
          {!posts ? t('正在加载…') : en ? 'No matches' : '没有匹配的' + label}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-2 overflow-y-auto overscroll-contain px-3 pb-3 sm:grid-cols-3">
          {(preview ? list.slice(0, 15) : list).map(([name, n]) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === value}
              title={en && !isTag ? categoryName(name, labels.get(name)) : name}
              className="flex min-h-11 items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-left text-sm text-[var(--heading)] hover:bg-[var(--hover)] aria-pressed:bg-[var(--tint)] aria-pressed:text-[var(--link)]"
              onClick={() => {
                onSelect(name === value ? '' : name)
                close()
              }}
            >
              <span className="break-words [overflow-wrap:anywhere]">
                {en && !isTag ? categoryName(name, labels.get(name)) : name}
              </span>
              <span className="text-xs tabular-nums text-[var(--muted)]">
                {n}
              </span>
            </button>
          ))}
        </div>
      )}
      {preview && (
        <button
          type="button"
          className="shrink-0 border-t border-[var(--line)] py-3.5 text-sm text-[var(--link)]"
          onClick={() => setAll(true)}
        >
          {en
            ? `Show all ${list.length} tags`
            : `查看全部 ${list.length} 个标签`}
        </button>
      )}
    </div>
  )
}
