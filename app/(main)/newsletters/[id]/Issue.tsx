import { and, eq, lte } from 'drizzle-orm'
import { type Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'

import { Container } from '~/components/ui/Container'
import { db } from '~/db'
import { newsletters } from '~/db/schema'
import { alternates, type Locale, localPath } from '~/lib/locale'

async function getNewsletter(id: string, locale: Locale) {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound()
  const [newsletter] = await db
    .select()
    .from(newsletters)
    .where(
      and(eq(newsletters.id, Number(id)), lte(newsletters.sentAt, new Date()))
    )

  if (!newsletter || !newsletter.body) {
    notFound()
  }

  const translated = !!(newsletter.bodyEn && newsletter.subjectEn)
  const english = locale === 'en' && translated
  return {
    ...newsletter,
    translated,
    english,
    body: english ? newsletter.bodyEn : newsletter.body,
    subject: english ? newsletter.subjectEn : newsletter.subject,
  }
}

type Params = Promise<{ id: string }>
export async function metadataFor(locale: Locale, route: Params) {
  const params = await route

  const newsletter = await getNewsletter(params.id, locale)

  const imageUrlRegex = /!\[[^\]]*\]\((.*?)\)/
  const match = newsletter.body?.match(imageUrlRegex)
  let imageUrl: string | undefined = undefined

  if (match) {
    imageUrl = match[1]
  }

  return {
    alternates: alternates(
      `/newsletters/${newsletter.id}`,
      locale,
      newsletter.translated
    ),
    ...(locale === 'en' && !newsletter.translated
      ? { robots: { index: false, follow: true } }
      : {}),
    title: newsletter.subject,
    description: newsletter.subject,
    openGraph: {
      images: imageUrl ? [{ url: imageUrl }] : undefined,
      title: newsletter.subject ?? '',
      description: newsletter.subject ?? '',
      type: 'article',
      locale: newsletter.english ? 'en_US' : 'zh_CN',
      url: newsletter.english
        ? `/en/newsletters/${newsletter.id}`
        : `/newsletters/${newsletter.id}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: newsletter.subject ?? '',
      description: newsletter.subject ?? '',
      images: imageUrl ? [{ url: imageUrl }] : undefined,
      site: '@okooo5km',
      creator: '@okooo5km',
    },
  } satisfies Metadata
}

export async function Issue({
  locale,
  params: route,
}: {
  locale: Locale
  params: Params
}) {
  const params = await route

  const newsletter = await getNewsletter(params.id, locale)

  if (!newsletter.body) {
    return null
  }

  return (
    <Container className="mt-8 sm:mt-12">
      <article
        lang={newsletter.english ? 'en' : 'zh-CN'}
        className="os-card prose mx-auto max-w-xl break-words p-5 dark:prose-invert sm:p-8"
      >
        {locale === 'en' && !newsletter.english && (
          <p lang="en">This issue is available in Simplified Chinese only.</p>
        )}
        <h1>{newsletter.subject}</h1>
        <ReactMarkdown>{newsletter.body}</ReactMarkdown>
      </article>
      <Link
        href={localPath('/newsletters', locale)}
        className="mx-auto mt-6 block max-w-xl text-[var(--link)]"
      >
        {locale === 'en' ? 'All issues' : '查看往期邮件'}
      </Link>
    </Container>
  )
}
