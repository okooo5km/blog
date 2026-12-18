'use client'

import { domMax, LazyMotion, MotionConfig } from 'framer-motion'
import * as React from 'react'

// 同步提供 domMax（站点用到 layout / layoutId）。异步加载 features 会让
// SSR 出来的 initial={{ opacity: 0 }} 元素多等一次 chunk 往返才可见，伤 LCP。
export function MotionProvider({ children }: { children: React.ReactNode }) {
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
