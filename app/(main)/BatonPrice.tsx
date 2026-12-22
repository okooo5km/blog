'use client'

import { useSyncExternalStore } from 'react'

import { useEnglish } from '~/components/Language'
import { onPageResume } from '~/lib/page-resume'

// Match Baton checkout, including its exclusive cutoff in Beijing time.
const endsAt = '2027-01-04T23:59:59+08:00'
const deadline = Date.parse(endsAt)
const regular = '$9.9'
const earlyBird = '$6.9'

function subscribe(notify: () => void) {
  let timer: number
  function schedule() {
    window.clearTimeout(timer)
    const remaining = deadline - Date.now()
    if (remaining > 0) {
      timer = window.setTimeout(refresh, Math.min(remaining, 2_147_483_647))
    }
  }
  function refresh() {
    schedule()
    notify()
  }
  schedule()
  const stop = onPageResume(window, refresh)
  return () => {
    window.clearTimeout(timer)
    stop()
  }
}

export function BatonPrice({ highlight = false }: { highlight?: boolean }) {
  const en = useEnglish()
  // Cached HTML can outlive the offer. Only show a price once the browser
  // has checked the deadline, including on back/forward cache restores.
  const active = useSyncExternalStore(
    subscribe,
    () => Date.now() < deadline,
    () => null
  )
  if (active === null) return null

  const offer = en ? `Early bird ${earlyBird}` : `早鸟价 ${earlyBird}`
  if (highlight) {
    return active ? (
      <span className="absolute left-[5%] top-[3%] rounded-full bg-white/90 px-2 py-0.5 text-[clamp(10px,7cqi,12px)] font-semibold leading-4 text-orange-900 shadow-sm">
        {offer}
      </span>
    ) : null
  }

  return (
    <span className="absolute right-6 top-6 flex flex-col items-end gap-1 text-xs text-[var(--muted)]">
      {active ? (
        <>
          <span className="rounded-full bg-orange-100 px-2.5 py-1 font-semibold text-orange-900">
            {offer}
          </span>
          <span>
            <s>{regular}</s> ·{' '}
            <time dateTime={endsAt}>{en ? 'Ends Jan 4' : '1 月 4 日截止'}</time>
          </span>
        </>
      ) : (
        <span>
          {en ? 'Lifetime' : '买断'} {regular}
        </span>
      )}
    </span>
  )
}
