import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import {
  type NextFetchEvent,
  type NextRequest,
  NextResponse,
} from 'next/server'

import { canonicalPostSlugByLowercase } from '~/config/mixed-case-post-slugs'
import { getIP } from '~/lib/ip'
import {
  chineseFallback,
  detectLocale,
  localeCookie,
  localPath,
  parseLocale,
} from '~/lib/locale'

export const config = {
  // Some legacy article slugs contain a literal dot (including .md).
  matcher: ['/((?!_next|studio|.*\\..*).*)', '/blog/:slug', '/en/blog/:slug'],
}

const isPublicRoute = createRouteMatcher([
  '/',
  '/en',
  '/en/blog(.*)',
  '/en/guestbook',
  '/en/projects',
  '/en/ama',
  '/en/newsletters(.*)',
  '/en/feed',
  '/en/rss',
  '/studio(.*)',
  '/api(.*)',
  '/blog(.*)',
  '/en/confirm(.*)',
  '/en/unsubscribe',
  '/en/sign-in(.*)',
  '/en/sign-up(.*)',
  '/confirm(.*)',
  '/projects',
  '/guestbook',
  '/newsletters(.*)',
  '/about',
  '/rss',
  '/feed',
  '/ama',
  '/unsubscribe',
  '/sign-in(.*)',
  '/sign-up(.*)',
])

const isContentRoute = createRouteMatcher([
  '/',
  '/en',
  '/en/blog(.*)',
  '/en/guestbook',
  '/en/projects',
  '/en/ama',
  '/en/newsletters(.*)',
  '/en/feed',
  '/en/rss',
  '/blog(.*)',
  '/projects',
  '/guestbook',
  '/newsletters(.*)',
  '/about',
  '/rss',
  '/feed',
  '/ama',
])

const clerkCookieNames = ['__session', '__client_uat', '__clerk_db_jwt']

// 没有任何 Clerk 状态的公开内容请求（搜索/AI 爬虫、首次访问）不需要鉴权。
// Clerk 开发实例会把这类文档请求 307 到 *.clerk.accounts.dev 握手，
// 该响应带 X-Robots-Tag: noindex, nofollow，会让 Google 把整站判为 noindex。
function canSkipClerk(req: NextRequest) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return false
  }
  if (
    !isContentRoute(req) &&
    !/^\/(?:en\/)?(?:confirm\/[^/]+|unsubscribe)$/.test(req.nextUrl.pathname)
  ) {
    return false
  }
  for (const key of req.nextUrl.searchParams.keys()) {
    if (key.startsWith('__clerk')) {
      return false
    }
  }

  return !req.cookies
    .getAll()
    .some(({ name }) =>
      clerkCookieNames.some(
        (prefix) => name === prefix || name.startsWith(`${prefix}_`)
      )
    )
}

const handleWithClerk = clerkMiddleware(async (auth, req: NextRequest) => {
  const { nextUrl } = req

  const blockedIPs: Array<string> = []
  const ip = getIP(req)
  const isApi = nextUrl.pathname.startsWith('/api/')

  if (blockedIPs?.includes(ip)) {
    if (isApi) {
      return NextResponse.json(
        { error: 'You have been blocked.' },
        { status: 403 }
      )
    }

    nextUrl.pathname = '/blocked'
    return NextResponse.rewrite(nextUrl)
  }

  if (nextUrl.pathname === '/blocked') {
    nextUrl.pathname = '/'
    return NextResponse.redirect(nextUrl)
  }

  if (!isPublicRoute(req)) {
    await auth.protect()
  }
})

// /blog/macos-dev-foo → /blog/macOS-dev-foo for slugs whose case was lost upstream.
function redirectMixedCaseSlug(req: NextRequest) {
  const match = req.nextUrl.pathname.match(/^(?:\/en)?\/blog\/([^/]+)\/?$/)
  if (!match) {
    return null
  }
  let slug: string
  try {
    slug = decodeURIComponent(match[1])
  } catch {
    return null
  }
  const canonical = canonicalPostSlugByLowercase.get(slug.toLowerCase())
  if (!canonical || canonical === slug) {
    return null
  }
  const url = req.nextUrl.clone()
  url.pathname = `${req.nextUrl.pathname.startsWith('/en/') ? '/en' : ''}/blog/${encodeURIComponent(canonical)}`
  return NextResponse.redirect(url, 301)
}

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  const slugRedirect = redirectMixedCaseSlug(req)
  if (slugRedirect) {
    return slugRedirect
  }

  // Only negotiate unprefixed public page requests. Explicit English URLs,
  // feeds, auth callbacks and machine clients keep stable, cacheable URLs.
  const path = req.nextUrl.pathname
  const preference = parseLocale(req.cookies.get(localeCookie)?.value)
  const languages = req.headers.get('accept-language')
  if (
    (req.method === 'GET' || req.method === 'HEAD') &&
    (isContentRoute(req) ||
      ['/sign-in', '/sign-up', '/unsubscribe'].includes(path)) &&
    localPath(path, 'en') !== path &&
    !req.headers.has('rsc') &&
    !Array.from(req.nextUrl.searchParams.keys()).some((key) =>
      key.startsWith('__clerk')
    ) &&
    !/bot|crawler|spider|preview/i.test(req.headers.get('user-agent') ?? '') &&
    (preference === 'en' ||
      (!preference &&
        req.nextUrl.searchParams.get(chineseFallback) !== '1' &&
        detectLocale(languages) === 'en'))
  ) {
    const url = req.nextUrl.clone()
    url.pathname = localPath(path, 'en')
    const response = NextResponse.redirect(url, 307)
    response.headers.set('Cache-Control', 'private, no-store')
    response.headers.set('Vary', 'Accept-Language, Cookie')
    return response
  }

  if (canSkipClerk(req)) {
    return NextResponse.next()
  }

  return handleWithClerk(req, event)
}
