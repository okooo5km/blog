import { GuestBook, metadataFor } from '~/app/(main)/guestbook/GuestbookPage'

export const dynamic = 'force-dynamic'

export function generateMetadata() {
  return metadataFor('zh')
}

export default function Page() {
  return <GuestBook locale="zh" />
}
