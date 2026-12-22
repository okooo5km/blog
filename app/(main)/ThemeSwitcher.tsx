'use client'

import { m } from 'framer-motion'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

import { useCopy, useEnglish } from '~/components/Language'

const themes = [
  { value: 'system', label: '自动（跟随系统）', icon: Monitor },
  { value: 'light', label: '浅色', icon: Sun },
  { value: 'dark', label: '深色', icon: Moon },
]

export function ThemeSwitcher() {
  const t = useCopy()
  const en = useEnglish()

  const { theme, setTheme } = useTheme()
  const selected = themes.findIndex(({ value }) => value === theme)
  return (
    <div className="theme-switch" role="radiogroup" aria-label={t('颜色模式')}>
      {selected >= 0 && (
        <m.span
          className="theme-indicator pointer-events-none absolute"
          aria-hidden
          initial={false}
          animate={{ x: `${selected * 100}%` }}
          transition={{ duration: 0.2, ease: [0.2, 0.75, 0.25, 1] }}
        />
      )}
      {themes.map(({ value, label: zhLabel, icon: Icon }) => {
        const label = en
          ? { system: 'System', light: 'Light', dark: 'Dark' }[value]
          : zhLabel
        return (
          <label key={value} title={label} className="relative cursor-pointer">
            <input
              type="radio"
              className="sr-only"
              name="theme"
              value={value}
              aria-label={label}
              checked={theme === value}
              onChange={() => setTheme(value)}
            />
            <span>
              <Icon size={16} strokeWidth={1.8} aria-hidden />
            </span>
          </label>
        )
      })}
    </div>
  )
}
