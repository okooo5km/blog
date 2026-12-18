'use client'

import React from 'react'
import { useReward } from 'react-rewards'

export function SubbedCelebration() {
  const { reward } = useReward('subbed-celebration', 'confetti', {
    position: 'absolute',
    elementCount: 12,
    spread: 80,
    elementSize: 8,
    lifetime: 65,
  })

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => reward(), 250)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div className="pb-16"></div>
}
