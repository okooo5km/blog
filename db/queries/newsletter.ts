import { sql } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '~/db'
import { blogState, subscribers } from '~/db/schema'
import type { Locale } from '~/lib/locale'

export const newsletterAddress = z
  .string()
  .trim()
  .max(254)
  .email()
  .toLowerCase()
export const subscriptionInput = z.object({
  data: z.object({
    email: newsletterAddress,
    locale: z.enum(['zh', 'en']).default('zh'),
  }),
})

type Recipient = { email: string; locale: Locale; token: string }
type Issue = {
  subject: string
  body: string
  subjectEn?: string
  bodyEn?: string
}

const day = 86400000
const address = sql`lower(trim(email))`

// Only the newest confirmed preference for a legacy mixed-case address counts.
export const activeSubscribers = sql`
  SELECT id, email, locale, subscribed_at FROM (
    SELECT id, ${address} AS email, locale, subscribed_at, unsubscribed_at,
      row_number() OVER (PARTITION BY ${address} ORDER BY updated_at DESC, id DESC) AS rank
    FROM subscribers
    WHERE email IS NOT NULL AND subscribed_at IS NOT NULL
  ) WHERE rank = 1 AND subscribed_at <= unixepoch('subsec')*1000 AND unsubscribed_at IS NULL`

export function newsletterStore(database = db) {
  return {
    async request(email: string, locale: Locale, token: string) {
      const now = Date.now()
      // INSERT ... WHERE NOT EXISTS is atomic even for concurrent signups.
      await database.run(sql`
        INSERT INTO subscribers (email)
        SELECT ${email} WHERE NOT EXISTS (SELECT 1 FROM subscribers WHERE ${address} = ${email})`)
      const changed = await database.all(sql`
        UPDATE subscribers SET token = ${token}, pending_locale = ${locale}, updated_at = ${now}
        WHERE id = (SELECT id FROM subscribers WHERE ${address} = ${email}
          ORDER BY subscribed_at IS NOT NULL DESC, updated_at DESC, id DESC LIMIT 1)
          AND (token IS NULL OR updated_at IS NULL OR updated_at < ${now - 60000})
        RETURNING id`)
      return changed.length > 0
    },
    cancelRequest(token: string) {
      return database.run(sql`
        UPDATE subscribers SET token = NULL, pending_locale = NULL WHERE token = ${token}`)
    },
    async confirm(token: string) {
      // Older confirmation links have no pending locale. They may only confirm
      // an initial signup, never reactivate an unsubscribed address.
      const now = Date.now()
      const [result] = await database.all<{ locale: Locale }>(sql`
        UPDATE subscribers
        SET subscribed_at = COALESCE(subscribed_at, ${now}), unsubscribed_at = NULL,
          locale = COALESCE(pending_locale, locale), pending_locale = NULL,
          token = NULL, updated_at = ${now}
        WHERE token = ${token} AND updated_at >= ${now - day}
          AND (pending_locale IS NOT NULL OR (subscribed_at IS NULL AND unsubscribed_at IS NULL))
        RETURNING locale`)
      return result?.locale
    },
    async recipients(email?: string) {
      const filter = email ? sql`WHERE email = ${email}` : sql``
      // Keep opt-out links valid during preference changes. Only opaque random
      // tokens go in email, and each address has one token until it opts out.
      await database.run(sql`
        INSERT OR IGNORE INTO blog_state (key, value)
        SELECT 'newsletter:unsubscribe:' || id, json_quote(lower(hex(randomblob(24))))
        FROM (${activeSubscribers}) ${filter}`)
      const results = await database.all<Recipient>(sql`
        SELECT email, locale, json_extract(value, '$') AS token
        FROM (${activeSubscribers}) JOIN blog_state ON key = 'newsletter:unsubscribe:' || id
        ${filter} ORDER BY id`)
      return results.filter((r) => newsletterAddress.safeParse(r.email).success)
    },
    async unsubscribe(token: string) {
      // Rotate the token in the same D1 transaction as the opt-out. Clear
      // pending changes as well so an old link cannot undo the opt-out.
      const secret = sql`key GLOB 'newsletter:unsubscribe:*' AND value = json_quote(${token})`
      await database.batch([
        database.update(subscribers).set({
          token: null,
          pendingLocale: null,
          unsubscribedAt: new Date(),
          updatedAt: new Date(),
        }).where(sql`${address} IN (
          SELECT lower(trim(s.email)) FROM subscribers s JOIN blog_state
            ON key = 'newsletter:unsubscribe:' || s.id WHERE ${secret}
        )`),
        database.delete(blogState).where(secret),
      ])
    },
    async reserve(issue: Issue) {
      const { subject, body, subjectEn = '', bodyEn = '' } = issue
      const now = Date.now()
      // Claim the issue before any external calls. A second submit or a
      // partial send must never trigger another blind broadcast.
      const [row] = await database.all<{ id: number }>(sql`
        INSERT INTO newsletters (subject,body,subject_en,body_en,created_at)
        SELECT ${subject}, ${body}, ${subjectEn}, ${bodyEn}, ${now}
        WHERE NOT EXISTS (
          SELECT 1 FROM newsletters WHERE created_at >= ${now - day}
          AND subject = ${subject} AND body = ${body}
          AND COALESCE(subject_en, '') = ${subjectEn} AND COALESCE(body_en, '') = ${bodyEn}
        ) RETURNING id`)
      return row?.id
    },
  }
}
