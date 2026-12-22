import { NextResponse } from 'next/server'

import { checkMailRequest } from '~/app/api/newsletter/access'
import { emailConfig } from '~/config/email'
import { newsletterStore, subscriptionInput } from '~/db/queries/newsletter'
import ConfirmSubscriptionEmail, {
  confirmationSubject,
} from '~/emails/ConfirmSubscription'
import { url } from '~/lib'
import { localPath } from '~/lib/locale'
import { getResend } from '~/lib/mail'

export async function POST(req: Request) {
  const store = newsletterStore()
  // Both the browser confirmation form and List-Unsubscribe-Post send a POST.
  const token = new URL(req.url).searchParams.get('token')
  try {
    if (token !== null) {
      if (!/^[0-9a-f]{48}$/.test(token))
        return NextResponse.json({ error: 'invalid_input' }, { status: 400 })
      await store.unsubscribe(token)
      return NextResponse.json({ status: 'success' })
    }

    // Links sent before personalized opt-out URLs have no token. Prove control
    // of the inbox and return the same response for unknown addresses.
    const parsed = subscriptionInput.safeParse(
      await req.json().catch(() => null)
    )
    if (!parsed.success)
      return NextResponse.json({ error: 'invalid_input' }, { status: 400 })
    const { email, locale } = parsed.data.data
    const denied = await checkMailRequest(req, email)
    if (denied) return denied
    const [recipient] = await store.recipients(email)
    if (recipient) {
      const link = url(localPath('/unsubscribe', locale))
      link.searchParams.set('token', recipient.token)
      const result = await getResend().emails.send({
        from: emailConfig.from,
        to: email,
        subject: confirmationSubject(locale, true),
        react: ConfirmSubscriptionEmail({
          locale,
          link: link.href,
          unsubscribe: true,
        }),
      })
      if (result.error || !result.data?.id) throw new Error('mail_failed')
    }
    return NextResponse.json({ status: 'pending' })
  } catch {
    console.error('[Newsletter] Could not process unsubscribe request')
    return NextResponse.json({ error: 'unsubscribe_failed' }, { status: 500 })
  }
}
