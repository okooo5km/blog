import {
  chineseFallback,
  detectLocale,
  type LanguagePreference,
  type Locale,
  localeCookie,
  localPath,
  parseLocale,
  unprefixed,
} from '~/lib/locale'

type Browser = Pick<Window, 'document' | 'localStorage'>

function cookieLocale(browser: Browser) {
  try {
    const cookie = browser.document.cookie
      .split(/;\s*/)
      .find((part) => part.startsWith(localeCookie + '='))
    return parseLocale(cookie?.slice(localeCookie.length + 1))
  } catch {
    return undefined
  }
}

// Keep the server's existing cookie authoritative, including for returning
// visitors who chose a language before local storage was introduced.
export function syncPreference(browser: Browser, choice?: LanguagePreference) {
  const cookie = cookieLocale(browser)
  let backup: string | null = null
  try {
    backup = browser.localStorage.getItem(localeCookie)
  } catch {
    // Browsers can block either storage mechanism independently.
  }
  const preference = choice ?? cookie ?? parseLocale(backup) ?? 'system'
  const manual = parseLocale(preference)
  if (cookie !== manual || choice === 'system') {
    try {
      browser.document.cookie = `${localeCookie}=${manual ?? ''}; Path=/; Max-Age=${manual ? 31536000 : 0}; SameSite=Lax`
    } catch {
      // Verify the write below. Some browsers also silently reject cookies.
    }
  }
  if ((manual ?? null) !== backup) {
    try {
      if (manual) browser.localStorage.setItem(localeCookie, manual)
      else browser.localStorage.removeItem(localeCookie)
    } catch {
      // Cookie-only mode.
    }
  }
  return {
    preference,
    recovered: !cookie && !!manual && !choice,
    cookie: cookieLocale(browser),
  }
}

export function systemLocale(
  browser: Pick<Navigator, 'languages' | 'language'>
) {
  return detectLocale(browser.languages?.[0] || browser.language)
}

export function languageTarget(
  href: string,
  locale: Locale,
  state: ReturnType<typeof syncPreference>,
  system: Locale,
  action: 'restore' | 'redirect' | 'change'
) {
  const { preference, recovered, cookie } = state
  const url = new URL(href)
  // Direct /en links stay in English. Missing cookies may have caused
  // middleware to send a returning Chinese reader to /en automatically.
  if (action !== 'change') {
    if (preference === 'system') return
    if (locale === 'en' && !(recovered && action === 'redirect')) return
    if (
      Array.from(url.searchParams.keys()).some((key) =>
        key.startsWith('__clerk')
      )
    )
      return
  }
  const next = preference === 'system' ? system : preference
  if (url.searchParams.has(chineseFallback))
    url.searchParams.delete(chineseFallback)
  // Without this one-request override, an English Accept-Language header
  // would redirect a cookie-blocked Chinese selection back to /en forever.
  if (next === 'zh' && preference === 'zh' && cookie !== 'zh') {
    url.searchParams.set(chineseFallback, '1')
  }
  if (next !== locale) url.pathname = localPath(unprefixed(url.pathname), next)
  if (url.href !== href) return url
}
