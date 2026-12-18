'use client'

import { domMax, LazyMotion, MotionConfig } from 'framer-motion'
import { type ReactNode, useEffect } from 'react'

// 首屏可能早于 JS 显示。只在监听器就绪且滚动停止后开启卡片悬停。
function useCardHover() {
  useEffect(() => {
    const hover = window.matchMedia('(hover: hover)')
    const root = document.documentElement
    let timer: number | undefined

    function onScroll() {
      if (timer === undefined) root.removeAttribute('data-card-hover')
      else window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        root.setAttribute('data-card-hover', '')
        timer = undefined
      }, 100)
    }

    function disable() {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(timer)
      timer = undefined
      root.removeAttribute('data-card-hover')
    }

    function syncHover() {
      if (!hover.matches) return disable()
      window.addEventListener('scroll', onScroll, { passive: true })
      onScroll()
    }

    syncHover()
    hover.addEventListener('change', syncHover)
    return () => {
      hover.removeEventListener('change', syncHover)
      disable()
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
