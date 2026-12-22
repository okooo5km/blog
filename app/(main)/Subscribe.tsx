'use client'
import { Mail } from 'lucide-react'
import { useState } from 'react'

import { useLocale } from '~/components/Language'

export function Subscribe() {
  const locale = useLocale()
  const en = locale === 'en'
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>(
    'idle'
  )
  return (
    <section className="os-card px-5 py-6">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Mail aria-hidden size={18} className="text-[var(--muted)]" />
        {en ? 'Newsletter' : '邮件订阅'}
      </h2>
      <form
        className="mt-4 space-y-3"
        onSubmit={async (event) => {
          event.preventDefault()
          const data = Object.fromEntries(new FormData(event.currentTarget))
          setState('sending')
          try {
            const response = await fetch('/api/newsletter', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ data }),
            })
            setState(response.ok ? 'sent' : 'error')
          } catch {
            setState('error')
          }
        }}
      >
        <input
          type="email"
          required
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-label={en ? 'Email address' : '邮箱地址'}
          className="os-field h-11 w-full px-3 text-base"
        />
        <label className="flex items-center justify-between gap-2 text-sm text-[var(--muted)]">
          {en ? 'Email language' : '邮件语言'}
          <select
            name="locale"
            defaultValue={locale}
            className="os-field h-10 px-2 text-[var(--ink)]"
          >
            <option value="zh">简体中文</option>
            <option value="en">English</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={state === 'sending'}
          className="os-button os-primary min-h-11 w-full"
        >
          {state === 'sending'
            ? en
              ? 'Sending…'
              : '发送中…'
            : en
              ? 'Subscribe or update'
              : '订阅或更新偏好'}
        </button>
        <p role="status" className="text-xs leading-5 text-[var(--muted)]">
          {state === 'sent'
            ? en
              ? 'Check your inbox to confirm your preference.'
              : '请查收邮件，点击链接确认订阅偏好。'
            : state === 'error'
              ? en
                ? 'Couldn’t send the email. Try again later.'
                : '发送失败，请稍后重试。'
              : en
                ? 'Use the same address to change your email language.'
                : '使用原邮箱即可更新邮件语言。'}
        </p>
      </form>
    </section>
  )
}
