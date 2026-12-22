import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import { BlogPostPage } from '~/app/(main)/blog/BlogPostPage'
import { kvKeys } from '~/config/kv'
import { alternates, type Locale, localPath } from '~/lib/locale'
import { getPostStatistics } from '~/lib/post-statistics'
import { seo } from '~/lib/seo'
import { getBlogPost } from '~/sanity/queries'

type Params = Promise<{ slug: string }>
export async function metadataFor(locale: Locale, route: Params) {
  const params = await route

  const post = await getBlogPost(params.slug, locale)
  if (!post) {
    notFound()
  }

  const { title, description, mainImage } = post

  return {
    alternates: alternates(
      `/blog/${encodeURIComponent(post.slug)}`,
      locale,
      post.hasEnglish
    ),
    ...(locale === 'en' && !post.hasEnglish
      ? {
          robots: {
            index: false,
            follow: true,
            googleBot: { index: false, follow: true },
          },
        }
      : {}),
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: mainImage.asset.url,
        },
      ],
      type: 'article',
      url: localPath(`/blog/${encodeURIComponent(post.slug)}`, post.language),
      locale: post.language === 'en' ? 'en_US' : 'zh_CN',
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt,
      authors: [seo.url.href],
    },
    twitter: {
      images: [
        {
          url: mainImage.asset.url,
        },
      ],
      title,
      description,
      card: 'summary_large_image',
      site: '@okooo5km',
      creator: '@okooo5km',
    },
  } satisfies Metadata
}

export async function Article({
  locale,
  params: route,
}: {
  locale: Locale
  params: Params
}) {
  const params = await route

  const post = await getBlogPost(params.slug, locale)
  if (!post) {
    notFound()
  }

  const related = post.related ?? []
  const keys = [
    kvKeys.postViews(post._id),
    `reactions:${post._id}`,
    ...related.map(({ _id }) => kvKeys.postViews(_id)),
  ]
  let values: unknown[] = []
  try {
    values = await getPostStatistics(keys)
  } catch (error) {
    console.error('Post statistics unavailable', error)
  }
  const views = typeof values[0] === 'number' ? values[0] : 0
  const reactions = Array.isArray(values[1])
    ? (values[1] as number[])
    : undefined
  const relatedViews = related.map((_, index) =>
    typeof values[index + 2] === 'number' ? (values[index + 2] as number) : 0
  )

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.description,
            image: post.mainImage?.asset?.url,
            datePublished: post.publishedAt,
            dateModified: post._updatedAt ?? post.publishedAt,
            mainEntityOfPage: new URL(
              localPath(
                `/blog/${encodeURIComponent(post.slug)}`,
                post.language
              ),
              seo.url
            ).href,
            author: {
              '@type': 'Person',
              name: locale === 'en' ? 'Shili (5km)' : '十里（5km）',
              '@id': new URL('/#person', seo.url).href,
              url: seo.url.href,
            },
            inLanguage: post.language === 'en' ? 'en' : 'zh-CN',
          }).replace(/</g, '\\u003c'),
        }}
      />
      <BlogPostPage
        post={post}
        views={views}
        relatedViews={relatedViews}
        reactions={reactions}
      />
    </>
  )
}
