import type { ResolvingMetadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { BlogArchive, getBlogMetadata } from '~/app/(main)/blog/BlogArchive'
import { type Locale, localPath } from '~/lib/locale'

type Params = Promise<{ page: string }>
export async function metadataFor(
  locale: Locale,
  params: Params,
  parent: ResolvingMetadata
) {
  return getBlogMetadata((await params).page, parent, locale)
}
export async function PaginatedArchive({
  params,
  locale,
}: {
  params: Params
  locale: Locale
}) {
  const { page } = await params
  if (!/^[1-9]\d*$/.test(page) || !Number.isSafeInteger(Number(page)))
    notFound()
  if (page === '1') permanentRedirect(localPath('/blog', locale))
  return <BlogArchive locale={locale} page={Number(page)} />
}
