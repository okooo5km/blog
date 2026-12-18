'use client'

import { domMax, LazyMotion, MotionConfig } from 'framer-motion'
import { type ReactNode, useEffect } from 'react'

// A stationary pointer crosses every card as the page scrolls. Only change
// hover styles at the edges of a scroll, without re-rendering the page.
function useCardHover() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return
    const root = document.documentElement
    let timer: number | undefined
    function restore() {
      root.removeAttribute('data-scrolling')
      timer = undefined
    }
    function onScroll() {
      if (timer === undefined) root.setAttribute('data-scrolling', '')
      else window.clearTimeout(timer)
      timer = window.setTimeout(restore, 100)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(timer)
      restore()
    }
  }, [])
}

// 同步提供 domMax（站点用到 layout / layoutId）。异步加载 features 会让
// SSR 出来的 initial={{ opacity: 0 }} 元素多等一次 chunk 往返才可见，伤 LCP。
export function MotionProvider({ children }: { children: ReactNode }) {
  useCardHover()
  return (
    <LazyMotion features={domMax}>
      <MotionConfig
        reducedMotion="user"
        transition={{ duration: 0.16, ease: [0.2, 0.75, 0.25, 1] }}
      >
        {children}
      </MotionConfig>
    </LazyMotion>
  )
}
