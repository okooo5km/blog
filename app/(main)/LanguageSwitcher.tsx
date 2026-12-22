'use client'

import { Check, Globe } from 'lucide-react'
import { useEffect, useState } from 'react'

import { useLocale } from '~/components/Language'
import { Popover } from '~/components/ui/Popover'
import {
  detectLocale,
  type Locale,
  localeCookie,
  localPath,
  unprefixed,
} from '~/lib/locale'

type Preference = Locale | 'system'

function preference(): Preference {
  const value = document.cookie
    .split('; ')
    .find((item) => item.startsWith(localeCookie + '='))
    ?.split('=')[1]
  return value === 'zh' || value === 'en' ? value : 'system'
}

const scrollKey = 'language-scroll'
function applyPreference(value: Preference, locale: Locale) {
  document.cookie = `${localeCookie}=${value}; Path=/; Max-Age=${value === 'system' ? 0 : 31536000}; SameSite=Lax`
  const next = value === 'system' ? detectLocale(navigator.language) : value
  if (next === locale) return
  const url = new URL(location.href)
  url.pathname = localPath(unprefixed(url.pathname), next)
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
  location.assign(url)
}

export function LanguageSwitcher() {
  const locale = useLocale()
  const en = locale === 'en'
  const [selected, setSelected] = useState<Preference>('system')
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const sync = () => {
      if (preference() === 'system') applyPreference('system', locale)
    }
    window.addEventListener('languagechange', sync)
    return () => window.removeEventListener('languagechange', sync)
  }, [locale])
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(scrollKey)
      sessionStorage.removeItem(scrollKey)
      if (!saved) return
      const { path, progress, at } = JSON.parse(saved)
      if (path !== location.href || Date.now() - at > 30000) return
      const restore = () => {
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
  const label = en ? 'Language' : '语言'
  return (
    <Popover.Root
      open={open}
      onOpenChange={(value) => {
        if (value) setSelected(preference())
        setOpen(value)
      }}
    >
      <Popover.Trigger
        aria-label={label}
        title={label}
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
                onClick={() => {
                  setOpen(false)
                  applyPreference(value, locale)
                }}
                className="flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-sm hover:bg-[var(--hover)] aria-pressed:text-[var(--link)]"
              >
                <span lang={value === 'system' ? undefined : value}>
                  {value === 'system'
                    ? en
                      ? 'System'
                      : '跟随系统'
                    : value === 'zh'
                      ? '简体中文'
                      : 'English'}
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
