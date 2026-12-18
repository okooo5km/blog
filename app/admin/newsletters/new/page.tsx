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

const CreateNewsletterSchema = z.object({
  subject: z.string().min(1),
  body: z.string().min(1),
})

export default function CreateNewsletterPage() {
  async function addNewsletter(formData: FormData) {
    'use server'

    const data = CreateNewsletterSchema.parse(
      Object.fromEntries(formData.entries())
    )

    // 修改查询条件：只获取已确认订阅且未退订的用户
    const subs = await db
      .select({
        email: subscribers.email,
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

    const subscriberEmails = new Set(
      subs
        .filter((sub) => typeof sub.email === 'string' && sub.email.length > 0)
        .map((sub) => sub.email)
    )

    // 检查是否有有效的订阅者
    if (subscriberEmails.size === 0) {
      throw new Error('没有有效的订阅者')
    }

    try {
      // 发送 newsletter
      const { error } = await getResend().emails.send({
        subject: data.subject,
        from: emailConfig.from,
        to: env.SITE_NOTIFICATION_EMAIL_TO ?? [],
        reply_to: emailConfig.from,
        bcc: Array.from(subscriberEmails),
        react: NewslettersTemplate({
          subject: data.subject,
          body: data.body,
        }),
      })

      if (error) throw new Error(error.message)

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
      <h1>Create a newsletter</h1>

      <div className="os-card mt-5 p-4 sm:p-6">
        <form className="flex flex-col gap-4" action={addNewsletter}>
          <div className="flex flex-col space-y-2">
            <label htmlFor="subject" className="text-sm font-medium">
              Subject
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
              Body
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

          <footer className="border-t border-[var(--line)] pt-4">
            <div className="flex justify-end">
              <Button type="submit">Create</Button>
            </div>
          </footer>
        </form>
      </div>
    </>
  )
}
