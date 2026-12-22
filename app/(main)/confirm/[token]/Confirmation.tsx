import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'

import { Container } from '~/components/ui/Container'
import { db } from '~/db'
import { subscribers } from '~/db/schema'
import { type Locale, localPath } from '~/lib/locale'

import { SubbedCelebration } from './SubbedCelebration'

type Params = Promise<{ token: string }>
export function metadataFor(locale: Locale, _params: Params) {
  return { title: locale === 'en' ? 'Subscription confirmed' : '感谢你的订阅' }
}
export async function Confirmation({
  locale,
  params: route,
}: {
  locale: Locale
  params: Params
}) {
  const params = await route

  const [subscriber] = await db
    .select()
    .from(subscribers)
    .where(eq(subscribers.token, params.token))

  if (
    !subscriber ||
    (!subscriber.pendingLocale &&
      (subscriber.subscribedAt || subscriber.unsubscribedAt))
  ) {
    redirect(localPath('/', locale))
  }

  const [confirmed] = await db
    .update(subscribers)
    .set({
      subscribedAt: subscriber.subscribedAt ?? new Date(),
      unsubscribedAt: null,
      locale: subscriber.pendingLocale ?? subscriber.locale,
      pendingLocale: null,
      token: null,
      updatedAt: new Date(),
    })
    .where(eq(subscribers.token, params.token))
    .returning({ id: subscribers.id })
  if (!confirmed) redirect(localPath('/', locale))

  return (
    <Container className="mt-8 sm:mt-12">
      <header className="os-card relative mx-auto max-w-2xl px-5 py-12">
        <h1
          className="w-full text-center text-2xl font-bold tracking-tight sm:text-4xl"
          id="subbed-celebration"
        >
          🥳 {locale === 'en' ? 'Thanks for subscribing!' : '感谢你的订阅'} 🎉
        </h1>
      </header>
      <SubbedCelebration />
    </Container>
  )
}
