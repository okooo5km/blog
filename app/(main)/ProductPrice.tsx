'use client'

import { useSyncExternalStore } from 'react'

import { useEnglish } from '~/components/Language'
import { onPageResume } from '~/lib/page-resume'

// Both checkouts use exclusive deadlines in Beijing time.
const prices = [
  {
    id: 'product-baton',
    prefix: '',
    labelZh: '买断',
    labelEn: 'Lifetime',
    regular: '$9.9',
    earlyBird: '$6.9',
    ...scheduleOffer('2027-01-04T23:59:59+08:00'),
  },
  {
    id: 'product-speedcube',
    prefix: 'CFOP ',
    labelZh: 'CFOP 课程',
    labelEn: 'CFOP course',
    regular: '$19.99',
    earlyBird: '$9.99',
    ...scheduleOffer('2027-01-22T00:00:00+08:00'),
  },
]

function scheduleOffer(endsAt: string) {
  const deadline = Date.parse(endsAt)
  // Show the last eligible day, even if the cutoff is midnight.
  const lastDay = new Date(deadline - 1)
  const date = (locale: string) =>
    lastDay.toLocaleDateString(locale, {
      timeZone: 'Asia/Shanghai',
      month: 'short',
      day: 'numeric',
    })
  return {
    endsAt,
    endsZh: `${date('zh-CN')}截止`,
    endsEn: `Ends ${date('en-US')}`,
    isActive: () => Date.now() < deadline,
    subscribe: (notify: () => void) => subscribe(deadline, notify),
  }
}

function subscribe(deadline: number, notify: () => void) {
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

export function ProductPrice({
  productId,
  highlight = false,
}: {
  productId: string
  highlight?: boolean
}) {
  const price = prices.find((entry) => entry.id === productId)
  return price ? <Price price={price} highlight={highlight} /> : null
}

function Price({
  price,
  highlight,
}: {
  price: (typeof prices)[number]
  highlight: boolean
}) {
  const en = useEnglish()
  // Cached HTML can outlive the offer. Only show a price once the browser
  // has checked the deadline, including on back/forward cache restores.
  const active = useSyncExternalStore(
    price.subscribe,
    price.isActive,
    () => null
  )
  if (active === null) return null

  const offer = `${price.prefix}${en ? 'Early bird' : '早鸟价'} ${price.earlyBird}`
  if (highlight) {
    return active ? (
      <span className="absolute left-[5%] top-[3%] whitespace-nowrap rounded-full bg-white/90 px-[min(4cqi,0.5rem)] py-0.5 text-[clamp(10px,7cqi,12px)] font-semibold leading-4 tracking-[-0.035em] text-orange-900 shadow-sm">
        {offer}
      </span>
    ) : null
  }

  return (
    <span className="flex shrink-0 flex-col items-end gap-1 text-right text-[clamp(0.6875rem,5.75cqi,0.8125rem)] leading-6 text-[var(--muted)]">
      {active ? (
        <>
          <span className="whitespace-nowrap rounded-full bg-orange-100 px-[min(3.5cqi,0.625rem)] py-1 font-semibold tracking-tight text-orange-900">
            {offer}
          </span>
          <span>
            <s>{price.regular}</s> ·{' '}
            <time dateTime={price.endsAt}>
              {en ? price.endsEn : price.endsZh}
            </time>
          </span>
        </>
      ) : (
        <span>
          {en ? price.labelEn : price.labelZh} {price.regular}
        </span>
      )}
    </span>
  )
}
