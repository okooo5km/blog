'use client'

import { useCopy } from '~/components/Language'
import { Container } from '~/components/ui/Container'

export default function BlogPostPageSkeleton() {
  const t = useCopy()

  return (
    <Container data-loading="" className="mt-8 sm:mt-12">
      <div
        role="status"
        aria-label={t('正在加载文章')}
        className="min-h-screen"
      >
        <span className="sr-only">{t('正在加载文章…')}</span>
        <div
          aria-hidden="true"
          className="flex w-full justify-center gap-5 lg:justify-between"
        >
          <aside className="hidden w-44 shrink-0 lg:block xl:w-[200px]" />
          <div className="min-w-0 max-w-[752px] flex-1 motion-safe:animate-pulse lg:ml-6 xl:ml-4">
            <div className="mb-4 h-10 w-10 rounded-lg bg-zinc-200 dark:bg-zinc-800 lg:hidden" />
            <div className="os-card media-frame post-page space-y-6">
              <div className="frame-image aspect-video bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-10 w-5/6 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="space-y-4">
                {[0, 1, 2, 3].map((line) => (
                  <div
                    key={line}
                    className="h-4 rounded bg-zinc-200 dark:bg-zinc-800"
                  />
                ))}
              </div>
            </div>
          </div>
          <aside className="hidden w-14 shrink-0 lg:block" />
        </div>
      </div>
    </Container>
  )
}
