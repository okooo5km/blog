'use client'

import { Check, Globe } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { useLocale } from '~/components/Language'
import { Popover } from '~/components/ui/Popover'
import {
  languageTarget,
  syncPreference,
  systemLocale,
} from '~/lib/language-preference'
import { type LanguagePreference, localeCookie } from '~/lib/locale'

const scrollKey = 'language-scroll'
function navigate(url: URL | undefined) {
  if (!url) return
  if (url.pathname === location.pathname) {
    history.replaceState(history.state, '', url)
    return
  }
  try {
    sessionStorage.setItem(
      scrollKey,
      JSON.stringify({
        path: url.href,
        progress:
          scrollY /
          Math.max(1, document.documentElement.scrollHeight - innerHeight),
        at: Date.now(),
      })
    )
  } catch {
    /* Navigation still works without storage. */
  }
  location.replace(url)
}

export function LanguageSwitcher() {
  const locale = useLocale()
  const en = locale === 'en'
  const [selected, setSelected] = useState<LanguagePreference | null>(null)
  const [open, setOpen] = useState(false)
  const [system, setSystem] = useState(locale)
  const previous = useRef<LanguagePreference | undefined>(undefined)

  function choose(value: LanguagePreference) {
    const state = syncPreference(window, value)
    previous.current = value
    setSelected(value)
    setOpen(false)
    navigate(
      languageTarget(
        location.href,
        locale,
        state,
        systemLocale(navigator),
        'change'
      )
    )
  }

  useEffect(() => {
    const sync = (reason: 'restore' | 'languagechange' | 'storage') => {
      const state = syncPreference(window)
      const current = systemLocale(navigator)
      const changed =
        previous.current !== undefined && previous.current !== state.preference
      previous.current = state.preference
      setSelected(state.preference)
      setSystem(current)
      const follow =
        reason === 'languagechange' && state.preference === 'system'
      // A change in another tab must not discard a comment or guestbook draft.
      if (
        Array.from(document.querySelectorAll('textarea')).some(
          (field) => field.value
        )
      )
        return
      const navigation = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined
      const restore = navigation?.redirectCount ? 'redirect' : 'restore'
      navigate(
        languageTarget(
          location.href,
          locale,
          state,
          current,
          changed || follow ? 'change' : restore
        )
      )
    }
    const onLanguage = () => sync('languagechange')
    const onStorage = (event: StorageEvent) => {
      if (event.key === localeCookie || event.key === null) sync('storage')
    }
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) sync('restore')
    }
    sync('restore')
    window.addEventListener('languagechange', onLanguage)
    window.addEventListener('storage', onStorage)
    window.addEventListener('pageshow', onShow)
    return () => {
      window.removeEventListener('languagechange', onLanguage)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('pageshow', onShow)
    }
  }, [locale])
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(scrollKey)
      if (!saved) return
      const { path, progress, at } = JSON.parse(saved)
      if (Date.now() - at > 30000) {
        sessionStorage.removeItem(scrollKey)
        return
      }
      if (path !== location.href) return
      const restore = () => {
        sessionStorage.removeItem(scrollKey)
        if (location.hash && document.getElementById(location.hash.slice(1)))
          return
        window.scrollTo({
          top: progress * (document.documentElement.scrollHeight - innerHeight),
          behavior: 'instant',
        })
      }
      if (document.readyState === 'complete') restore()
      else window.addEventListener('load', restore, { once: true })
      return () => window.removeEventListener('load', restore)
    } catch {
      /* Storage may be disabled. */
    }
  }, [])
  const names = {
    system: en ? 'System' : '跟随系统',
    zh: '简体中文',
    en: 'English',
  }
  const label = en ? 'Language' : '语言'
  return (
    <Popover.Root
      open={open}
      onOpenChange={(value) => {
        if (value) {
          setSelected(syncPreference(window).preference)
          setSystem(systemLocale(navigator))
        }
        setOpen(value)
      }}
    >
      <Popover.Trigger
        aria-label={label}
        title={selected ? label + ' · ' + names[selected] : label}
        className="icon-link grid h-11 w-10 place-items-center rounded-lg aria-expanded:text-[var(--link)]"
      >
        <Globe size={19} strokeWidth={1.8} aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          aria-label={label}
          className="w-44 !p-1.5"
        >
          <div role="group" aria-label={label}>
            {(['system', 'zh', 'en'] as const).map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={selected === value}
                onClick={() => choose(value)}
                className="flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-sm hover:bg-[var(--hover)] aria-pressed:text-[var(--link)]"
              >
                <span
                  className="text-left"
                  lang={value === 'system' ? undefined : value}
                >
                  {names[value]}
                  {value === 'system' && (
                    <span
                      className="block text-xs text-[var(--muted)]"
                      lang={system}
                    >
                      {names[system]}
                    </span>
                  )}
                </span>
                {selected === value && <Check size={16} aria-hidden />}
              </button>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
