'use client'

import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes'
import { type ComponentProps, useEffect, useState } from 'react'

import { syncTheme } from '~/lib/theme-preference'

function ThemeSync() {
  const { resolvedTheme, setTheme, theme } = useTheme()

  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      const saved = syncTheme(window)
      if (saved !== theme) setTheme(saved)
    }
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [setTheme, theme])

  useEffect(() => {
    // A manual choice can be the opposite of the browser's media query.
    for (const meta of document.querySelectorAll<HTMLMetaElement>(
      'meta[name="theme-color"]'
    )) {
      meta.content = resolvedTheme === 'dark' ? '#24262c' : '#ffffff'
    }
  }, [resolvedTheme])
  return null
}

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  const [fallback] = useState(() =>
    typeof document === 'undefined'
      ? 'system'
      : document.documentElement.dataset.themeFallback ?? 'system'
  )
  return (
    <NextThemesProvider defaultTheme={fallback} {...props}>
      <ThemeSync />
      {children}
    </NextThemesProvider>
  )
}
