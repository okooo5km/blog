'use client'

import { useState } from 'react'

import { useCopy, useEnglish } from '~/components/Language'
import { Button } from '~/components/ui/Button'
import { Container } from '~/components/ui/Container'

export function UnsubscribeForm({ token }: { token?: string }) {
  const t = useCopy()
  const en = useEnglish()
  const [state, setState] = useState<
    'idle' | 'busy' | 'pending' | 'done' | 'error'
  >('idle')
  const done = state === 'done'
  const requested = state === 'pending'
  return (
    <Container className="mt-8 sm:mt-12">
      <section className="os-card mx-auto max-w-md space-y-5 p-6 text-center">
        <h1 className="text-2xl font-semibold">{t('取消订阅')}</h1>
        {done || requested ? (
          <p role="status">
            {done
              ? t('退订成功！感谢您曾经的关注')
              : en
                ? 'If you’re subscribed, check your inbox for a link to confirm.'
                : '如果该地址已订阅，请查收邮件并通过链接确认退订。'}
          </p>
        ) : (
          <form
            className="space-y-4"
            onSubmit={async (event) => {
              event.preventDefault()
              const email = new FormData(event.currentTarget).get('email')
              setState('busy')
              try {
                const response = await fetch(
                  '/api/newsletter/unsubscribe' +
                    (token ? '?token=' + encodeURIComponent(token) : ''),
                  {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      data: { email, locale: en ? 'en' : 'zh' },
                    }),
                  }
                )
                if (!response.ok) throw new Error()
                const data: { status: string } = await response.json()
                setState(data.status === 'success' ? 'done' : 'pending')
              } catch {
                setState('error')
              }
            }}
          >
            {token ? (
              <p>
                {en
                  ? 'Stop receiving the 5KM newsletter?'
                  : '确定不再接收 5KM 邮件吗？'}
              </p>
            ) : (
              <label className="block">
                {t('请输入您要退订的邮箱地址')}
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  aria-label={t('要退订的邮箱地址')}
                  placeholder="your@email.com"
                  className="os-field mt-4 w-full px-4 py-2"
                />
              </label>
            )}
            <Button type="submit" disabled={state === 'busy'}>
              {state === 'busy'
                ? t('处理中...')
                : token
                  ? t('确认退订')
                  : en
                    ? 'Email me a confirmation link'
                    : '发送退订确认链接'}
            </Button>
            {state === 'error' && (
              <p role="alert">
                {en
                  ? 'Couldn’t process this request. Please try again later.'
                  : '操作失败，请稍后重试。'}
              </p>
            )}
          </form>
        )}
      </section>
    </Container>
  )
}
