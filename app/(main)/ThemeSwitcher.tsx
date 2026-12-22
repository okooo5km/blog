'use client'

import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useState } from 'react'

import { useCopy, useEnglish } from '~/components/Language'
import { Popover } from '~/components/ui/Popover'
import { syncTheme } from '~/lib/theme-preference'

const themes = [
  { value: 'system', zh: '跟随系统', en: 'System', icon: Monitor },
  { value: 'light', zh: '浅色', en: 'Light', icon: Sun },
  { value: 'dark', zh: '深色', en: 'Dark', icon: Moon },
] as const

export function ThemeSwitcher() {
  const t = useCopy()
  const language = useEnglish() ? 'en' : 'zh'
  const { theme, setTheme, systemTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const active = themes.find(({ value }) => theme === value) ?? themes[0]
  const system = themes.find(({ value }) => value === systemTheme)
  const Icon = active.icon
  const label = t('颜色模式')

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={label}
        title={label + ' · ' + active[language]}
        className="icon-link grid h-11 w-10 place-items-center rounded-lg aria-expanded:text-[var(--link)]"
      >
        <Icon size={19} strokeWidth={1.8} aria-hidden />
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
            {themes.map((option) => (
              <button
                type="button"
                key={option.value}
                aria-pressed={option === active}
                onClick={() => {
                  setTheme(option.value)
                  syncTheme(window, option.value)
                  setOpen(false)
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm hover:bg-[var(--hover)] aria-pressed:text-[var(--link)]"
              >
                <option.icon size={17} strokeWidth={1.8} aria-hidden />
                <span className="text-left">
                  {option[language]}
                  {option.value === 'system' && system && (
                    <span className="block text-xs text-[var(--muted)]">
                      {system[language]}
                    </span>
                  )}
                </span>
                {option === active && (
                  <Check className="ml-auto" size={16} aria-hidden />
                )}
              </button>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
