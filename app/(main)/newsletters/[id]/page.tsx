import { eq } from 'drizzle-orm'
import { type Metadata } from 'next'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'

import { Container } from '~/components/ui/Container'
import { db } from '~/db'
import { newsletters } from '~/db/schema'

export const dynamic = 'force-dynamic'

async function getNewsletter(id: string) {
  const [newsletter] = await db
    .select()
    .from(newsletters)
    .where(eq(newsletters.id, parseInt(id)))

  if (!newsletter || !newsletter.body) {
    notFound()
  }

  return newsletter
}

export async function generateMetadata(props: {
  params: Promise<{ id: string }>
}) {
  const params = await props.params
  const newsletter = await getNewsletter(params.id)

  const imageUrlRegex = /!\[[^\]]*\]\((.*?)\)/
  const match = newsletter.body?.match(imageUrlRegex)
  let imageUrl: string | undefined = undefined

  if (match) {
    imageUrl = match[1]
  }

  return {
    alternates: { canonical: `/newsletters/${newsletter.id}` },
    title: newsletter.subject,
    description: newsletter.subject,
    openGraph: {
      images: imageUrl ? [{ url: imageUrl }] : undefined,
      title: newsletter.subject ?? '',
      description: newsletter.subject ?? '',
      type: 'article',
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

export default async function NewsletterRenderPage(props: {
  params: Promise<{ id: string }>
}) {
  const params = await props.params
  const newsletter = await getNewsletter(params.id)

  if (!newsletter.body) {
    return null
  }

  return (
    <Container className="mt-8 sm:mt-12">
      <article className="os-card prose mx-auto max-w-xl break-words p-5 dark:prose-invert sm:p-8">
        <ReactMarkdown>{newsletter.body}</ReactMarkdown>
      </article>
    </Container>
  )
}

export const revalidate = 3600
