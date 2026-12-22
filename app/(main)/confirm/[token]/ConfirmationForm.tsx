'use client'

import { useActionState } from 'react'

import { Button } from '~/components/ui/Button'
import type { Locale } from '~/lib/locale'

import { SubbedCelebration } from './SubbedCelebration'

export function ConfirmationForm({
  locale,
  confirm,
}: {
  locale: Locale
  confirm: () => Promise<Locale | 'expired'>
}) {
  const [status, action, pending] = useActionState<Locale | 'expired' | null>(
    confirm,
    null
  )
  const en = locale === 'en'
  const done = status === 'en' || status === 'zh'
  return (
    <section className="os-card relative mx-auto max-w-xl space-y-6 px-5 py-12 text-center">
      <h1 className="text-2xl font-semibold" id="subbed-celebration">
        {done
          ? en
            ? 'Thanks for subscribing!'
            : '感谢你的订阅！'
          : en
            ? 'Confirm your 5KM newsletter preferences'
            : '确认 5KM 邮件订阅偏好'}
      </h1>
      {done ? (
        <>
          <p>
            {en
              ? `You’ll receive the newsletter in ${status === 'en' ? 'English' : 'Simplified Chinese'}.`
              : `你将收到${status === 'en' ? '英文' : '简体中文'}版邮件。`}
          </p>
          <SubbedCelebration />
        </>
      ) : status === 'expired' ? (
        <p role="status">
          {en
            ? 'This link has expired or was already used. Request another one from the homepage.'
            : '链接已过期或已使用，请回首页重新申请。'}
        </p>
      ) : (
        <form action={action}>
          <Button type="submit" disabled={pending}>
            {en ? 'Confirm subscription' : '确认订阅'}
          </Button>
        </form>
      )}
    </section>
  )
}
