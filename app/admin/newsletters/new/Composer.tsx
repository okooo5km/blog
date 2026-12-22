'use client'

import { TextInput } from '@tremor/react'
import { useState } from 'react'

import { Button } from '~/components/ui/Button'

export function Composer({
  addNewsletter,
}: {
  addNewsletter: (form: FormData) => Promise<string>
}) {
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  return (
    <>
      <h1>新建邮件</h1>

      <div className="os-card mt-5 p-4 sm:p-6">
        <form
          className="flex flex-col gap-4"
          onSubmit={async (event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            if (!window.confirm('确认向符合语言偏好的订阅者发送这期邮件？'))
              return
            setPending(true)
            setMessage('')
            try {
              setMessage(await addNewsletter(form))
            } catch {
              setMessage('提交失败，请先核对发送记录。')
            } finally {
              setPending(false)
            }
          }}
        >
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
          {message && (
            <p role="alert" className="text-sm text-[var(--red)]">
              {message}
            </p>
          )}
          <footer className="border-t border-[var(--line)] pt-4">
            <div className="flex justify-end">
              <Button type="submit" disabled={pending}>
                {pending ? '发送中…' : '发送'}
              </Button>
            </div>
          </footer>
        </form>
      </div>
    </>
  )
}
