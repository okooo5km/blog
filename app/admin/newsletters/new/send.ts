import { eq } from 'drizzle-orm'
import { z } from 'zod'

import { emailConfig } from '~/config/email'
import { db } from '~/db'
import { newsletterStore } from '~/db/queries/newsletter'
import { newsletters } from '~/db/schema'
import NewslettersTemplate from '~/emails/NewslettersTemplate'
import { env } from '~/env.mjs'
import { url } from '~/lib'
import { localPath } from '~/lib/locale'
import { getResend } from '~/lib/mail'

const subject = z
  .string()
  .trim()
  .max(256)
  .regex(/^[^\r\n]*$/)
export const newsletterInput = z
  .object({
    subject: subject.min(1),
    body: z.string().trim().min(1),
    subjectEn: subject.default(''),
    bodyEn: z.string().trim().default(''),
  })
  .refine((input) => Boolean(input.subjectEn) === Boolean(input.bodyEn))

export async function sendNewsletter(form: FormData) {
  if (env.NODE_ENV !== 'production' || env.APP_ENV !== 'production')
    return '当前环境不允许发送邮件。'
  const parsed = newsletterInput.safeParse(Object.fromEntries(form.entries()))
  if (!parsed.success)
    return '请检查中英文标题和正文是否成对填写，标题限 256 字。'
  const issue = {
    ...parsed.data,
    subject: parsed.data.subject,
    body: parsed.data.body,
  }
  const store = newsletterStore()
  const recipients = (await store.recipients()).filter(
    (r) => r.locale === 'zh' || (r.locale === 'en' && issue.bodyEn)
  )
  if (!recipients.length) return '本期没有符合语言偏好的有效订阅者。'
  const resend = getResend()
  const id = await store.reserve(issue)
  if (!id) return '过去 24 小时内已提交相同内容，请查看发送记录。'

  let accepted = 0
  try {
    // One message per recipient so the opt-out URL stays private. Resend
    // accepts up to 100 messages per request. Keep batches small for Workers.
    for (let i = 0; i < recipients.length; i += 50) {
      if (i) await new Promise((resolve) => setTimeout(resolve, 600))
      const messages = recipients
        .slice(i, i + 50)
        .map(({ email, locale, token }) => {
          const subject = locale === 'en' ? issue.subjectEn : issue.subject
          const body = locale === 'en' ? issue.bodyEn : issue.body
          const archiveUrl = url(localPath('/newsletters/' + id, locale)).href
          const unsubscribeUrl = url(
            localPath('/unsubscribe', locale) + '?token=' + token
          ).href
          const oneClick = url(
            '/api/newsletter/unsubscribe?token=' + token
          ).href
          return {
            from: emailConfig.from,
            to: [email],
            subject,
            reply_to: emailConfig.from,
            headers: {
              'List-Unsubscribe': '<' + oneClick + '>',
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
            },
            react: NewslettersTemplate({
              locale,
              subject,
              body,
              archiveUrl,
              unsubscribeUrl,
            }),
          }
        })
      const { data, error } = await resend.batch.send(messages)
      if (error || data?.data?.length !== messages.length)
        throw new Error('incomplete_batch')
      accepted += messages.length
    }
    await db
      .update(newsletters)
      .set({ sentAt: new Date(), updatedAt: new Date() })
      .where(eq(newsletters.id, id))
    return null
  } catch {
    console.error('[Newsletter] Incomplete issue', id, accepted)
    return `第 ${id} 期发送未完成，已确认 Resend 接收 ${accepted} 封。请先核对发送记录，避免重复投递。`
  }
}
