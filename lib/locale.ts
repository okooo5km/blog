export type Locale = 'zh' | 'en'
export const localeCookie = 'site-language'

export function detectLocale(header: string | null): Locale {
  let preferred = ''
  let best = 0
  for (const entry of (header ?? '').split(',')) {
    const [tag, weight] = entry
      .trim()
      .toLowerCase()
      .split(/\s*;\s*q\s*=\s*/)
    const q = weight === undefined ? 1 : Number(weight)
    if (tag && tag !== '*' && q > best && q <= 1) {
      preferred = tag
      best = q
    }
  }
  return /^zh(?:-|$)/.test(preferred) ? 'zh' : 'en'
}

export function unprefixed(path: string) {
  return path.replace(/^\/en(?=\/|$)/, '') || '/'
}

export function localPath(path: string, locale: Locale) {
  if (
    !/^\/(?:$|[?#]|(?:blog|projects|guestbook|ama|sign-in|sign-up|newsletters|confirm|unsubscribe|feed\.xml)(?:[/?#]|$))/.test(
      path
    )
  )
    return path
  return locale === 'en' ? '/en' + (path === '/' ? '' : path) : path
}

export function htmlLang(locale: Locale) {
  return locale === 'zh' ? 'zh-CN' : 'en'
}

export function alternates(path: string, locale: Locale, translated = true) {
  return {
    canonical: translated ? localPath(path, locale) : path,
    languages: translated
      ? { 'zh-CN': path, en: localPath(path, 'en') }
      : undefined,
    types: {
      'application/rss+xml': [
        {
          url: localPath('/feed.xml', locale),
          title: locale === 'en' ? 'RSS feed' : 'RSS 订阅',
        },
      ],
    },
  }
}
