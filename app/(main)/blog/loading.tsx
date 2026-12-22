'use client'

import { useCopy } from '~/components/Language'
import { Container } from '~/components/ui/Container'

export default function BlogArchiveSkeleton() {
  const t = useCopy()

  return (
    <Container data-loading="" className="mt-10 sm:mt-16">
      <div role="status" aria-label={t('正在加载博客列表')}>
        <span className="sr-only">{t('正在加载博客列表…')}</span>
        <div aria-hidden="true" className="motion-safe:animate-pulse">
          <div className="h-[60px] w-48 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-9 grid auto-rows-fr grid-cols-1 gap-6 sm:mt-10 lg:grid-cols-2">
            {[0, 1, 2, 3].map((card) => (
              <div
                key={card}
                className="os-card media-frame post-card post-archive"
              >
                <div className="post-cover frame-image bg-zinc-200 dark:bg-zinc-800" />
                <div className="px-2.5 pb-3 pt-4 sm:px-3 sm:pt-5">
                  <div className="h-7 w-5/6 rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="mt-3 h-5 w-3/5 rounded bg-zinc-200 dark:bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Container>
  )
}
