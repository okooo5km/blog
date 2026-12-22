import { Container } from '~/components/ui/Container'
import { newsletterStore } from '~/db/queries/newsletter'
import type { Locale } from '~/lib/locale'

import { ConfirmationForm } from './ConfirmationForm'

type Params = Promise<{ token: string }>
export function metadataFor(locale: Locale, _params: Params) {
  return {
    title: locale === 'en' ? 'Confirm subscription' : '确认订阅',
    referrer: 'no-referrer' as const,
  }
}

export async function Confirmation({
  locale,
  params,
}: {
  locale: Locale
  params: Params
}) {
  const { token } = await params
  // Email security scanners and page prefetchers must never consume the token.
  async function confirm() {
    'use server'
    const result = await newsletterStore().confirm(token)
    return result ?? 'expired'
  }

  return (
    <Container className="mt-8 sm:mt-12">
      <ConfirmationForm locale={locale} confirm={confirm} />
    </Container>
  )
}
