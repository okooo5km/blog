import Image from 'next/image'
import React from 'react'

import { BriefcaseIcon } from '~/assets'

type Resume = {
  company: string
  title: string
  start: string
  end?: string | null
  logo: string
}

export function Resume({ resume }: { resume: Resume[] }) {
  return (
    <div className="os-card px-5 py-6">
      <h2 className="flex items-center text-base font-semibold">
        <BriefcaseIcon className="h-5 w-5 flex-none text-[var(--muted)]" />
        <span className="ml-2">工作经历</span>
      </h2>
      <ol className="mt-6 space-y-7">
        {resume.map((role, roleIndex) => (
          <li key={roleIndex} className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 flex-none items-center justify-center">
              <Image
                src={role.logo}
                alt={role.company}
                className="h-8 w-8 rounded-md"
                width={32}
                height={32}
                fetchPriority="low"
              />
            </div>
            <dl className="flex flex-auto flex-wrap gap-x-2 gap-y-1.5">
              <dt className="sr-only">公司</dt>
              <dd className="w-full flex-none text-balance text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {role.company}
              </dd>
              <dt className="sr-only">职位</dt>
              <dd className="text-xs text-zinc-500 dark:text-zinc-400">
                {role.title}
              </dd>
              <dt className="sr-only">日期</dt>
              <dd className="ml-auto text-xs tabular-nums text-[var(--muted)]">
                {role.start}
                <span aria-hidden="true">—</span> {role.end ?? '至今'}
              </dd>
            </dl>
          </li>
        ))}
      </ol>
    </div>
  )
}
