import type { ResolvingMetadata } from 'next'

import { Home, metadataFor } from '~/app/(main)/Home'

export const revalidate = 60

export function generateMetadata(_: unknown, parent: ResolvingMetadata) {
  return metadataFor('zh', parent)
}

export default function Page() {
  return <Home locale="zh" />
}
