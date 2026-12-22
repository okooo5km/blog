import type { ResolvingMetadata } from 'next'

import {
  metadataFor,
  PaginatedArchive,
} from '~/app/(main)/blog/page/[page]/PaginatedArchive'

export const revalidate = 60
export function generateStaticParams() {
  return []
}

export function generateMetadata(
  props: { params: Promise<{ page: string }> },
  parent: ResolvingMetadata
) {
  return metadataFor('en', props.params, parent)
}

export default function Page(props: { params: Promise<{ page: string }> }) {
  return <PaginatedArchive locale="en" params={props.params} />
}
