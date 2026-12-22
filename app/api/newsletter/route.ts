import { eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { emailConfig } from '~/config/email'
import { db } from '~/db'
import { subscribers } from '~/db/schema'
import ConfirmSubscriptionEmail from '~/emails/ConfirmSubscription'
import { env } from '~/env.mjs'
import { url } from '~/lib'
import { getIP } from '~/lib/ip'
import { localPath } from '~/lib/locale'
import { getResend } from '~/lib/mail'
import { createRateLimit } from '~/lib/ratelimit'

const schema = z.object({
  email: z.string().trim().email(),
  locale: z.enum(['zh', 'en']).default('zh'),
})
const ratelimit = createRateLimit('RATE_NEWSLETTER')

export async function POST(req: NextRequest) {
  if (
    env.NODE_ENV === 'production' &&
    !(await ratelimit.limit('subscribe_' + getIP(req))).success
  ) {
    return NextResponse.json({ error: 'rate_limit' }, { status: 429 })
  }
  const parsed = z
    .object({ data: schema })
    .safeParse(await req.json().catch(() => null))
  if (!parsed.success)
    return NextResponse.json({ error: 'invalid_input' }, { status: 400 })
  const { email, locale } = parsed.data.data
  if (env.NODE_ENV !== 'production' || env.APP_ENV !== 'production') {
    return NextResponse.json({ error: 'mail_disabled' }, { status: 503 })
  }
  try {
    const token = crypto.randomUUID()
    const [subscriber] = await db
      .select({ id: subscribers.id })
      .from(subscribers)
      .where(eq(subscribers.email, email))
    // Never activate an address, undo an unsubscribe or switch an existing
    // subscriber's language until the inbox owner confirms the new token.
    const pending = { token, pendingLocale: locale, updatedAt: new Date() }
    if (subscriber)
      await db
        .update(subscribers)
        .set(pending)
        .where(eq(subscribers.id, subscriber.id))
    else await db.insert(subscribers).values({ email, ...pending })
    const result = await getResend().emails.send({
      from: emailConfig.from,
      to: email,
      subject:
        locale === 'en'
          ? 'Confirm your 5km newsletter preferences'
          : '确认 5km 邮件订阅偏好',
      react: ConfirmSubscriptionEmail({
        locale,
        link: url(localPath('/confirm/' + token, locale)).href,
      }),
    })
    if (result.error) throw new Error(result.error.name)
    return NextResponse.json({ status: 'success' })
  } catch (error) {
    console.error('[Newsletter]', error)
    return NextResponse.json({ error: 'subscribe_failed' }, { status: 500 })
  }
}
