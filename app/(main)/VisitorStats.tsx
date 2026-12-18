'use client'

import { CursorClickIcon, UsersIcon } from '~/assets'
import { prettifyNumber } from '~/lib/math'
import { useVisit } from '~/lib/visit'

export function VisitorStats() {
  const data = useVisit()
  const visitor = data?.lastVisitor
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[color:var(--muted)] sm:justify-start">
      <span className="flex items-center gap-1">
        <UsersIcon className="h-4 w-4 shrink-0" />
        总浏览量&nbsp;
        <span
          className="px-0.5 font-mono text-xs font-medium tabular-nums text-[color:var(--ink)]"
          title={data?.totalViews?.toString()}
        >
          {data ? prettifyNumber(data.totalViews, true) : '—'}
        </span>
      </span>
      {visitor && (
        <span className="flex items-center gap-1">
          <CursorClickIcon className="h-4 w-4 shrink-0" />
          最近访客来自&nbsp;
          {[visitor.city, visitor.country].filter(Boolean).join(', ')}
          <span>{visitor.flag}</span>
        </span>
      )}
    </div>
  )
}
