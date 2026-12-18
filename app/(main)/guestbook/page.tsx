import { PageHeading } from '~/app/(main)/PageHeading'
import { Container } from '~/components/ui/Container'
import { fetchGuestbookMessages } from '~/db/queries/guestbook'
import { shareMetadata } from '~/lib/share-metadata'

import { Guestbook } from './Guestbook'

export const dynamic = 'force-dynamic'

const title = '留言墙'
const description = '来打个招呼吧。'
export async function generateMetadata() {
  return {
    title,
    description,
    ...(await shareMetadata(
      'guestbook',
      '/guestbook',
      '十里的留言墙',
      description
    )),
  }
}

export default async function GuestBookPage() {
  const messages = await fetchGuestbookMessages()

  return (
    <Container className="mt-10 sm:mt-16">
      <div className="mx-auto max-w-3xl">
        <PageHeading title={title} description={description} icon="guestbook" />

        <Guestbook messages={messages} />
      </div>
    </Container>
  )
}
