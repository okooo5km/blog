'use client'

import { useQuery } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'

export type VisitStats = {
  totalViews: number
  postViews?: number
  lastVisitor?: { country: string; city?: string; flag: string } | null
}

const subscribe = () => () => {}

export function useVisit() {
  // The footer and article hydrate independently but share one query. Keep
  // each boundary's server markup until React has hydrated that boundary.
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const pathname = usePathname()
  const { data } = useQuery<VisitStats>({
    queryKey: ['visit', pathname],
    queryFn: async () => {
      const response = await fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pathname }),
      })
      if (!response.ok) throw new Error('Visit statistics unavailable')
      return response.json()
    },
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
  return hydrated ? data : undefined
}
