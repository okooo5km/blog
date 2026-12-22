// Run with node --import tsx --test scripts/check-newsletter.mjs.
// In-memory SQLite and a mock HTTP transport. No Cloudflare or Resend credentials required.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'

const require = createRequire(import.meta.url)
const sqlite = new DatabaseSync(':memory:')
for (const name of readdirSync('db/d1-migrations')
  .filter((f) => f.endsWith('.sql'))
  .sort()) {
  sqlite.exec(readFileSync('db/d1-migrations/' + name, 'utf8'))
}
let allowed = true
const env = {
  RATE_NEWSLETTER: { limit: async () => ({ success: allowed }) },
  BLOG_DB: {
    prepare: (sql) => ({
      bind: (...args) => ({
        all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
        run: async () => sqlite.prepare(sql).run(...args),
        raw: async () =>
          sqlite
            .prepare(sql)
            .all(...args)
            .map((r) => Object.values(r)),
      }),
    }),
    batch: async (queries) => Promise.all(queries.map((q) => q.run())),
  },
}
globalThis[Symbol.for('__cloudflare-context__')] = { env }
Object.assign(process.env, {
  NODE_ENV: 'production',
  APP_ENV: 'production',
  SKIP_ENV_VALIDATION: '1',
  RESEND_API_KEY: 'mock',
  NEXT_PUBLIC_SITE_EMAIL_FROM: 'newsletter@example.invalid',
  NEXT_PUBLIC_SITE_URL: 'https://example.invalid',
})
const deliveries = []
let reject = false
globalThis.fetch = async (path, options) => {
  assert.match(String(path), /^https:\/\/api\.resend\.com\/emails(\/batch)?$/)
  if (reject)
    return Response.json(
      { name: 'application_error', message: 'mock failure' },
      { status: 500 }
    )
  const messages = JSON.parse(options.body)
  deliveries.push(...[messages].flat())
  return Response.json(
    Array.isArray(messages)
      ? { data: messages.map(() => ({ id: 'mock' })) }
      : { id: 'mock' }
  )
}
const { POST: subscribe } = require('../app/api/newsletter/route.ts')
const {
  POST: unsubscribe,
} = require('../app/api/newsletter/unsubscribe/route.ts')
const { newsletterStore } = require('../db/queries/newsletter.ts')
const { sendNewsletter } = require('../app/admin/newsletters/new/send.ts')
const { metadataFor } = require('../app/(main)/newsletters/[id]/Issue.tsx')
const store = newsletterStore()
const post = (data, search = '') =>
  new Request('https://example.invalid/api/newsletter' + search, {
    method: 'POST',
    body: JSON.stringify({ data }),
    headers: { origin: 'https://example.invalid' },
  })
const issue = (fields) => {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) form.set(key, value)
  return form
}
const email = 'alice@example.invalid'
const bob = 'bob@example.invalid'
const confirmToken = () =>
  deliveries.at(-1).html.match(/\/confirm\/([\w-]+)/)[1]

test('invalid requests, rate limits and previews cannot send mail', async () => {
  assert.equal((await subscribe(post({ email: 'bad' }))).status, 400)
  assert.equal((await subscribe(post({ email, locale: 'de' }))).status, 400)
  allowed = false
  assert.equal((await subscribe(post({ email }))).status, 429)
  allowed = true
  process.env.APP_ENV = 'preview'
  assert.equal((await subscribe(post({ email }))).status, 503)
  assert.match(
    await sendNewsletter(issue({ subject: 'test', body: 'test' })),
    /环境/
  )
  process.env.APP_ENV = 'production'
  assert.equal(deliveries.length, 0)
})

test('confirmation is single-use, changes need consent, and legacy pending links work', async () => {
  const r = await subscribe(
    post({ email: ' Alice@EXAMPLE.invalid ', locale: 'en' })
  )
  assert.equal(r.status, 200)
  assert.equal(deliveries.at(-1).to, email)
  assert.match(deliveries.at(-1).html, /example.invalid\/en\/confirm\//)
  assert.equal((await store.recipients()).length, 0)
  assert.equal((await subscribe(post({ email }))).status, 429)
  assert.equal(await store.confirm(confirmToken()), 'en')
  assert.equal(await store.confirm(confirmToken()), undefined)
  assert.equal((await subscribe(post({ email, locale: 'zh' }))).status, 200)
  assert.equal((await store.recipients())[0].locale, 'en')
  assert.equal(await store.confirm(confirmToken()), 'zh')
  sqlite
    .prepare('INSERT INTO subscribers(email,token) VALUES (?,?)')
    .run(bob, 'legacy')
  assert.equal(await store.confirm('legacy'), 'zh')
  assert.equal(
    (await subscribe(post({ email: bob, locale: 'en' }))).status,
    200
  )
  assert.equal(await store.confirm(confirmToken()), 'en')
  assert.equal((await store.recipients()).length, 2)
})

test('bilingual and Chinese-only batches, duplicate submits, private unsubscribe links and archive', async () => {
  deliveries.length = 0
  const zh = { subject: '标题', body: '正文' }
  const both = { ...zh, subjectEn: 'Title', bodyEn: 'English body' }
  assert.match(
    await sendNewsletter(issue({ ...zh, subjectEn: 'Missing' })),
    /成对/
  )
  assert.equal(await sendNewsletter(issue(zh)), null)
  assert.equal(deliveries.length, 1)
  assert.deepEqual(deliveries[0].to, [email])
  assert.match(await sendNewsletter(issue(zh)), /相同内容/)
  assert.equal(await sendNewsletter(issue(both)), null)
  assert.equal(deliveries.length, 3)
  assert.deepEqual(deliveries[2].to, [bob])
  assert.match(deliveries[2].html, /en\/newsletters\/2/)
  assert.match(deliveries[2].html, /en\/unsubscribe\?token=/)
  assert.match(deliveries[2].html, /English body/)
  assert.doesNotMatch(deliveries[2].html, /正文|alice@/)
  assert.notEqual(
    deliveries[2].headers['List-Unsubscribe'],
    deliveries[1].headers['List-Unsubscribe']
  )
  const archived = (id) => metadataFor('en', Promise.resolve({ id }))
  assert.equal((await archived('1')).robots.index, false)
  assert.equal((await archived('2')).title, 'Title')
  await assert.rejects(archived('2abc'))
  reject = true
  assert.match(
    await sendNewsletter(issue({ ...zh, subject: 'Failed' })),
    /未完成/
  )
  reject = false
  await assert.rejects(archived('3'))
})

test('opt-out requires a private link, cancels pending changes, and rotates on re-subscription', async () => {
  const oneClick = deliveries[2].headers['List-Unsubscribe'].slice(1, -1)
  assert.equal((await unsubscribe(post({ email: bob }))).status, 200)
  assert.match(deliveries.at(-1).html, /unsubscribe\?token=/)
  assert.equal((await store.recipients()).length, 2)
  await subscribe(post({ email: bob, locale: 'zh' }))
  const pending = confirmToken()
  const optOut = () =>
    unsubscribe(
      new Request(oneClick, {
        method: 'POST',
        body: 'List-Unsubscribe=One-Click',
      })
    )
  assert.equal((await optOut()).status, 200)
  assert.equal(await store.confirm(pending), undefined)
  assert.equal((await store.recipients()).length, 1)
  await subscribe(post({ email: bob, locale: 'en' }))
  assert.equal((await store.recipients()).length, 1)
  assert.equal(await store.confirm(confirmToken()), 'en')
  await optOut()
  assert.equal((await store.recipients()).length, 2)
})

test('failed and expired confirmations cannot change an active preference', async () => {
  reject = true
  assert.equal(
    (await subscribe(post({ email: bob, locale: 'zh' }))).status,
    500
  )
  reject = false
  assert.equal((await store.recipients(bob))[0].locale, 'en')
  assert.equal(
    (await subscribe(post({ email: bob, locale: 'zh' }))).status,
    200
  )
  sqlite.prepare('UPDATE subscribers SET updated_at=1 WHERE email=?').run(bob)
  assert.equal(await store.confirm(confirmToken()), undefined)
  assert.equal((await store.recipients(bob))[0].locale, 'en')
})
