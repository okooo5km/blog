'use client'

import Image from 'next/image'
import React from 'react'

import { BriefcaseIcon } from '~/assets'
import { useCopy, useEnglish } from '~/components/Language'

const shortCompanyNames = new Map([
  ['十里软件科技（济南）有限责任公司', '十里软件科技（济南）'],
  ['智洋创新科技股份有限公司', '智洋创新'],
  ['青岛鼎信通讯股份有限公司', '青岛鼎信通讯'],
  ['5KM Tech, LLC', '5KM Tech'],
  ['5KM Software Tech Co., Ltd.', '5KM Software Technology'],
  ['Zhiyang Innovation Technology Co., Ltd.', 'Zhiyang Innovation'],
  ['Qingdao Topscomm Communication Co., Ltd.', 'Qingdao Topscomm'],
])

type Resume = {
  company: string
  title: string
  start: string
  end?: string | null
  logo: string
}

export function Resume({ resume }: { resume: Resume[] }) {
  const t = useCopy()
  const en = useEnglish()
  function date(value: string) {
    const match = value.match(/^(\d{4})[.-](0?[1-9]|1[0-2])$/)
    return en && match
      ? new Intl.DateTimeFormat('en', {
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        }).format(Date.UTC(Number(match[1]), Number(match[2]) - 1))
      : value
  }

  return (
    <div className="os-card px-5 py-6">
      <h2 className="flex items-center text-base font-semibold">
        <BriefcaseIcon className="h-5 w-5 flex-none text-[var(--muted)]" />
        <span className="ml-2">{t('工作经历')}</span>
      </h2>
      <ol className="mt-5 space-y-5">
        {resume.map((role, roleIndex) => (
          <li key={roleIndex} className="flex items-start gap-3">
            <Image
              src={role.logo}
              alt=""
              className="mt-1 h-8 w-8 flex-none rounded-md"
              width={32}
              height={32}
              fetchPriority="low"
            />
            <dl className="min-w-0 flex-1 text-xs leading-5 [overflow-wrap:anywhere]">
              <dt className="sr-only">{t('公司')}</dt>
              <dd
                className="mb-0.5 text-sm font-semibold leading-5 text-[var(--ink)]"
                title={role.company}
              >
                <span className="sr-only">{role.company}</span>
                <span aria-hidden="true">
                  {shortCompanyNames.get(role.company) ?? role.company}
                </span>
              </dd>
              <dt className="sr-only">{t('职位')}</dt>
              <dd className="text-[var(--heading)]">{role.title}</dd>
              <dt className="sr-only">{t('日期')}</dt>
              <dd className="tabular-nums text-[var(--muted)]">
                {date(role.start)} – {role.end ? date(role.end) : t('至今')}
              </dd>
            </dl>
          </li>
        ))}
      </ol>
    </div>
  )
}
