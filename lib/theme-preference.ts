export type ThemePreference = 'system' | 'light' | 'dark'

// Also serialized into the page before next-themes runs. Keep this function
// self-contained and only accept known themes from either storage mechanism.
export function syncTheme(
  browser: Window,
  choice?: ThemePreference
): ThemePreference {
  let saved: string | null = null
  let backup: string | undefined
  try {
    saved = browser.localStorage.getItem('theme')
  } catch {
    // Cookie-only mode.
  }
  try {
    backup = browser.document.cookie.match(
      /(?:^|;\s*)site-theme=(light|dark)(?:;|$)/
    )?.[1]
  } catch {
    // Local storage still works in browsers that block cookies.
  }
  const theme =
    choice ??
    (saved === 'light' || saved === 'dark' || saved === 'system'
      ? saved
      : backup === 'light' || backup === 'dark'
        ? backup
        : 'system')
  if (theme !== saved && (saved !== null || theme !== 'system')) {
    try {
      browser.localStorage.setItem('theme', theme)
    } catch {
      // Don't leave a stale value ahead of a newer cookie after a failed write.
      try {
        browser.localStorage.removeItem('theme')
      } catch {
        // Storage access denied.
      }
    }
  }
  const manual = theme === 'system' ? undefined : theme
  if (backup !== manual) {
    try {
      browser.document.cookie = `site-theme=${manual ?? ''}; Path=/; Max-Age=${manual ? 31536000 : 0}; SameSite=Lax`
    } catch {
      // A blocked cookie must not prevent switching the current page.
    }
  }
  return theme
}

// Repair localStorage before next-themes reads it. Remember a fallback only
// when the store can't be read or the write didn't stick.
export const themeScript = `(function (theme) {
  try {
    if ((localStorage.getItem('theme') || 'system') === theme) return
  } catch {}
  document.documentElement.dataset.themeFallback = theme
})( (${syncTheme.toString()})(window) )`

// Run directly after next-themes, before content. A full store can return
// null even though getItem works, so next-themes may have applied system.
export const themeFallbackScript = `(function (root) {
  var theme = root.dataset.themeFallback
  if (!theme) return
  var mode = theme === 'system'
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme
  root.classList.remove('dark', 'light')
  root.classList.add(mode)
  root.style.colorScheme = mode
})(document.documentElement)`
