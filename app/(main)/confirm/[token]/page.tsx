import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'

import { Container } from '~/components/ui/Container'
import { db } from '~/db'
import { subscribers } from '~/db/schema'

export const dynamic = 'force-dynamic'

import { SubbedCelebration } from './SubbedCelebration'

export const metadata = {
  title: '感谢你的订阅',
}

export default async function ConfirmPage(props: {
  params: Promise<{ token: string }>
}) {
  const params = await props.params
  const [subscriber] = await db
    .select()
    .from(subscribers)
    .where(eq(subscribers.token, params.token))

  if (!subscriber || subscriber.subscribedAt) {
    redirect('/')
  }

  await db
    .update(subscribers)
    .set({ subscribedAt: new Date(), token: null })
    .where(eq(subscribers.id, subscriber.id))

  return (
    <Container className="mt-8 sm:mt-12">
      <header className="os-card relative mx-auto max-w-2xl px-5 py-12">
        <h1
          className="w-full text-center text-2xl font-bold tracking-tight sm:text-4xl"
          id="subbed-celebration"
        >
          🥳 感谢你的订阅 🎉
        </h1>
      </header>
      <SubbedCelebration />
    </Container>
  )
}
