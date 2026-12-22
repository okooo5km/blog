import { NextResponse } from 'next/server'

import { env } from '~/env.mjs'
import { getIP } from '~/lib/ip'
import { createRateLimit } from '~/lib/ratelimit'

const limit = createRateLimit('RATE_NEWSLETTER')

export async function checkMailRequest(request: Request, email: string) {
  if (env.NODE_ENV !== 'production' || env.APP_ENV !== 'production') {
    return NextResponse.json({ error: 'mail_disabled' }, { status: 503 })
  }
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }
  if (
    !(await limit.limit('newsletter-ip:' + getIP(request))).success ||
    !(await limit.limit('newsletter-email:' + email)).success
  ) {
    return NextResponse.json({ error: 'rate_limit' }, { status: 429 })
  }
}
