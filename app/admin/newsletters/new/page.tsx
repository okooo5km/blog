import { currentUser } from '@clerk/nextjs/server'
import { TextInput } from '@tremor/react'
import { and, isNull, lte } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { Button } from '~/components/ui/Button'
import { emailConfig } from '~/config/email'
import { db } from '~/db'
import { newsletters, subscribers } from '~/db/schema'
import NewslettersTemplate from '~/emails/NewslettersTemplate'
import { env } from '~/env.mjs'
import { getResend } from '~/lib/mail'

const CreateNewsletterSchema = z
  .object({
    subject: z.string().min(1),
    body: z.string().trim().min(1),
    subjectEn: z.string().trim(),
    bodyEn: z.string().trim(),
  })
  .refine(
    (input) => !!input.subjectEn === !!input.bodyEn,
    '英文标题和正文请同时填写或同时留空'
  )

export default function CreateNewsletterPage() {
  async function addNewsletter(formData: FormData) {
    'use server'
    const owner = await currentUser()
    if (!owner?.publicMetadata.siteOwner) throw new Error('无权发送邮件')

    const data = CreateNewsletterSchema.parse(
      Object.fromEntries(formData.entries())
    )

    // 修改查询条件：只获取已确认订阅且未退订的用户
    const subs = await db
      .select({
        email: subscribers.email,
        locale: subscribers.locale,
      })
      .from(subscribers)
      .where(
        and(
          // 已确认订阅的时间
          lte(subscribers.subscribedAt, new Date()),
          // 未退订的用户（unsubscribedAt 为 null）
          isNull(subscribers.unsubscribedAt)
        )
      )

    const deliveries = (['zh', 'en'] as const)
      .map((locale) => {
        const subject = locale === 'en' ? data.subjectEn : data.subject
        const body = locale === 'en' ? data.bodyEn : data.body
        const recipients = [
          ...new Set(
            subs
              .filter((sub) => sub.locale === locale && sub.email)
              .map((sub) => sub.email)
          ),
        ]
        return { locale, subject, body, recipients }
      })
      .filter((batch) => batch.body && batch.recipients.length)
    if (!deliveries.length) throw new Error('所选语言没有有效的订阅者')
    try {
      for (const { locale, subject, body, recipients } of deliveries) {
        for (let i = 0; i < recipients.length; i += 49) {
          const batch = recipients.slice(i, i + 49)
          const { error } = await getResend().emails.send({
            subject,
            from: emailConfig.from,
            to: env.SITE_NOTIFICATION_EMAIL_TO || emailConfig.from,
            reply_to: emailConfig.from,
            bcc: batch,
            react: NewslettersTemplate({ locale, subject, body }),
          })
          if (error) throw new Error(error.message)
        }
      }
      // 记录到数据库
      await db.insert(newsletters).values({
        ...data,
        sentAt: new Date(),
      })
    } catch (error) {
      console.error('发送 newsletter 失败:', error)
      throw new Error('发送失败，请稍后重试')
    }
    redirect('/admin/newsletters')
  }

  return (
    <>
      <h1>新建邮件</h1>

      <div className="os-card mt-5 p-4 sm:p-6">
        <form className="flex flex-col gap-4" action={addNewsletter}>
          <div className="flex flex-col space-y-2">
            <label htmlFor="subject" className="text-sm font-medium">
              中文标题
            </label>
            <TextInput
              className="os-field"
              name="subject"
              id="subject"
              required
            />
          </div>

          <div className="flex flex-col space-y-2">
            <label htmlFor="body" className="text-sm font-medium">
              中文正文（Markdown）
            </label>
            <div className="mt-2">
              <textarea
                rows={20}
                name="body"
                id="body"
                className="os-field block w-full px-3 py-2 sm:text-sm"
                defaultValue={''}
                required
              />
            </div>
          </div>

          <fieldset className="space-y-3">
            <legend>英文版（可选）</legend>
            <p className="text-sm text-[var(--muted)]">
              同时填写英文标题和正文时，英文订阅者会收到译文。留空只发送给中文订阅者。
            </p>
            <label className="block">
              英文标题
              <input
                name="subjectEn"
                className="os-field block w-full px-3 py-2"
              />
            </label>
            <label className="block">
              英文正文（Markdown）
              <textarea
                name="bodyEn"
                rows={16}
                className="os-field block w-full px-3 py-2"
              />
            </label>
          </fieldset>
          <footer className="border-t border-[var(--line)] pt-4">
            <div className="flex justify-end">
              <Button type="submit">发送</Button>
            </div>
          </footer>
        </form>
      </div>
    </>
  )
}
