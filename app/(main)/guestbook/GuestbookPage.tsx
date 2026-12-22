import { PageHeading } from '~/app/(main)/PageHeading'
import { Container } from '~/components/ui/Container'
import { fetchGuestbookMessages } from '~/db/queries/guestbook'
import { type Locale } from '~/lib/locale'
import { shareMetadata } from '~/lib/share-metadata'

import { Guestbook } from './Guestbook'

function copy(locale: Locale) {
  return locale === 'en'
    ? { title: 'Guestbook', description: 'Stop by and say hello.' }
    : { title: '留言墙', description: '来打个招呼吧。' }
}
export async function metadataFor(locale: Locale) {
  const { title, description } = copy(locale)
  return {
    title,
    description,
    ...(await shareMetadata(
      'guestbook',
      '/guestbook',
      locale === 'en' ? 'Shili’s guestbook' : '十里的留言墙',
      description,
      undefined,
      locale
    )),
  }
}
export async function GuestBook({ locale }: { locale: Locale }) {
  const { title, description } = copy(locale)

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
