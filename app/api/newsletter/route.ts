import { NextResponse } from 'next/server'

import { emailConfig } from '~/config/email'
import { newsletterStore, subscriptionInput } from '~/db/queries/newsletter'
import ConfirmSubscriptionEmail, {
  confirmationSubject,
} from '~/emails/ConfirmSubscription'
import { url } from '~/lib'
import { localPath } from '~/lib/locale'
import { getResend } from '~/lib/mail'

import { checkMailRequest } from './access'

export async function POST(req: Request) {
  const parsed = subscriptionInput.safeParse(await req.json().catch(() => null))
  if (!parsed.success)
    return NextResponse.json({ error: 'invalid_input' }, { status: 400 })
  const { email, locale } = parsed.data.data
  const denied = await checkMailRequest(req, email)
  if (denied) return denied

  const store = newsletterStore()
  const token = crypto.randomUUID()
  try {
    if (!(await store.request(email, locale, token))) {
      return NextResponse.json({ error: 'rate_limit' }, { status: 429 })
    }
    const result = await getResend().emails.send({
      from: emailConfig.from,
      to: email,
      subject: confirmationSubject(locale),
      react: ConfirmSubscriptionEmail({
        locale,
        link: url(localPath('/confirm/' + token, locale)).href,
      }),
    })
    if (result.error || !result.data?.id) throw new Error('mail_failed')
    return NextResponse.json({ status: 'success' })
  } catch {
    await store.cancelRequest(token).catch(() => undefined)
    console.error('[Newsletter] Could not send confirmation')
    return NextResponse.json({ error: 'subscribe_failed' }, { status: 500 })
  }
}
