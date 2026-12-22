import { ArrowRight } from 'lucide-react'
import type { ResolvingMetadata } from 'next'
import React from 'react'

import { BlogPosts } from '~/app/(main)/blog/BlogPosts'
import { Headline } from '~/app/(main)/Headline'
import { Newsletter } from '~/app/(main)/Newsletter'
import { Photos } from '~/app/(main)/Photos'
import { Resume } from '~/app/(main)/Resume'
import { PencilSwooshIcon } from '~/assets'
import { NavigationLink } from '~/components/links/NavigationLink'
import { Container } from '~/components/ui/Container'
import { type Locale } from '~/lib/locale'
import { shareMetadata } from '~/lib/share-metadata'
import { getPreviewPhotos, getSettings } from '~/sanity/queries'

import { Subscribe } from './Subscribe'

export function metadataFor(locale: Locale, parent: ResolvingMetadata) {
  return shareMetadata(
    'home',
    '/',
    locale === 'en' ? 'Hi, I’m 5KM' : '你好，我是十里',
    locale === 'en'
      ? 'I build things, explore new ideas, and share what I learn.'
      : '享受创造，喜欢探索，更爱分享。',
    parent,
    locale
  )
}

export async function Home({ locale }: { locale: Locale }) {
  const settings = await getSettings(locale)
  const photos =
    settings?.heroPhotos ??
    (process.env.NODE_ENV === 'development' ? getPreviewPhotos() : null)

  return (
    <>
      <Container className="mt-10 sm:mt-16">
        <Headline />
      </Container>

      {photos && <Photos photos={photos} />}

      <Container className="mt-10 sm:mt-12">
        <div className="grid grid-cols-1 items-start gap-y-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-x-8">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center text-lg font-semibold">
              <PencilSwooshIcon className="h-5 w-5 flex-none text-[var(--muted)]" />
              <span className="ml-2">
                {locale === 'en' ? 'Recent posts' : '近期文章'}
              </span>
            </h2>
            <NavigationLink
              href="/blog"
              className="group flex min-h-8 items-center gap-1 text-sm font-medium text-[var(--link)] hover:underline"
            >
              {locale === 'en' ? 'All posts' : '更多文章'}
              <span aria-hidden="true" className="inline-flex items-center">
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
                  strokeWidth={2.25}
                />
              </span>
            </NavigationLink>
          </div>
          <div className="grid min-w-0 auto-rows-fr gap-6 lg:col-start-1">
            <BlogPosts locale={locale} />
          </div>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-2">
            {locale === 'zh' && <Newsletter />}
            <Subscribe />
            {settings?.resume && <Resume resume={settings.resume} />}
          </aside>
        </div>
      </Container>
    </>
  )
}
