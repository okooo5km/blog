'use client'

import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import React from 'react'

import { NewCommentIcon } from '~/assets'
import { useCopy } from '~/components/Language'

const STORAGE_PREFIX = 'blog:hint-seen:'
const AUTO_DISMISS_MS = 6000
const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000

type Props = {
  postKey: string
}

export function ParagraphCommentsHint({ postKey }: Props) {
  const t = useCopy()

  const reduceMotion = useReducedMotion()
  const storageKey = `${STORAGE_PREFIX}${postKey}`
  const [visible, setVisible] = React.useState(() => {
    try {
      const raw = window.localStorage.getItem(storageKey)
      const ts = Number(raw)
      return !raw || !Number.isFinite(ts) || Date.now() - ts > COOLDOWN_MS
    } catch {
      // Reading an article should still work when storage is blocked.
      return true
    }
  })
  const [paused, setPaused] = React.useState(false)

  const dismiss = React.useCallback(() => {
    setVisible(false)
    try {
      window.localStorage.setItem(storageKey, String(Date.now()))
    } catch {
      // The hint stays dismissed for this visit.
    }
  }, [storageKey])

  React.useEffect(() => {
    if (!visible || paused) return
    const timer = window.setTimeout(dismiss, AUTO_DISMISS_MS)
    return () => window.clearTimeout(timer)
  }, [visible, paused, dismiss])

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, height: 'auto', marginTop: '1.25rem' }}
          exit={{ opacity: 0, height: 0, marginTop: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.18, ease: 'easeOut' }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="mt-5 flex items-center gap-2 overflow-hidden text-xs text-[var(--muted)]"
        >
          <NewCommentIcon className="h-3.5 w-3.5 flex-none text-[var(--link)]" />
          <span className="flex-1">{t('悬停或轻点段落即可评论。')}</span>
          <button
            type="button"
            onClick={dismiss}
            aria-label={t('关闭提示')}
            className="icon-link flex h-7 w-7 flex-none items-center justify-center rounded-md transition hover:bg-[var(--hover)]"
          >
            <X className="h-3 w-3" />
          </button>
        </m.div>
      )}
    </AnimatePresence>
  )
}
