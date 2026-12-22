import assert from 'node:assert/strict'
import { test } from 'node:test'

import { CookieJar, JSDOM } from 'jsdom'
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { type NextFetchEvent, NextRequest } from 'next/server'

import {
  languageTarget,
  syncPreference,
  systemLocale,
} from '~/lib/language-preference'
import {
  alternates,
  chineseFallback,
  detectLocale,
  localeCookie,
  localPath,
  unprefixed,
} from '~/lib/locale'
import middleware, { config } from '~/middleware'

void test('Chinese locales and weighted language lists', () => {
  for (const tag of [
    'zh',
    'zh-Hant',
    'zh-Hans',
    'zh-TW',
    'ZH-hk',
    'zh-CN',
    'zh-SG',
    'en;q=0.1, zh-MO;q=0.9',
  ]) {
    assert.equal(detectLocale(tag), 'zh', tag)
  }
  for (const tag of [
    null,
    '*',
    'ja-JP,zh-CN;q=0.9',
    'fr',
    'de',
    'en-US',
    'zh;q=0',
    'zhx',
  ]) {
    assert.equal(detectLocale(tag), 'en', tag)
  }
})

void test('language links preserve search, pagination, slugs and anchors', () => {
  for (const path of [
    '/',
    '/?q=zipic',
    '/#projects',
    '/blog/MacOS#comments',
    '/blog?q=zipic&page=3',
    '/blog/page/3',
    '/guestbook',
    '/projects',
    '/feed.xml',
    '/newsletters/4',
  ]) {
    const translated = localPath(path, 'en')
    assert.equal(unprefixed(translated), path)
    assert.equal(localPath(translated, 'en'), translated)
  }
  for (const path of [
    '/api/search',
    '/about',
    '/studio',
    '/admin',
    '/github',
    'https://example.com/',
    '//example.com',
    '#comments',
  ]) {
    assert.equal(localPath(path, 'en'), path)
    assert.equal(unprefixed(path), path)
  }
  assert.equal(localPath('/?q=zipic', 'en'), '/en?q=zipic')
  assert.equal(alternates('/blog/test', 'en', false).canonical, '/blog/test')
  assert.equal(alternates('/blog/test', 'en', false).languages, undefined)
  assert.equal(
    alternates('/blog/test', 'en', true).languages.en,
    '/en/blog/test'
  )
})

void test('manual choice overrides browser language while explicit English links and feeds stay stable', async () => {
  const request = async (path: string, lang: string, preference?: string) => {
    const req = new NextRequest(new URL(path, 'https://5km.studio'), {
      headers: {
        'accept-language': lang,
        cookie: preference ? localeCookie + '=' + preference : '',
      },
    })
    const result = await middleware(req, {} as NextFetchEvent)
    assert.ok(result instanceof Response)
    return result
  }
  const redirect = await request('/blog?q=zipic', 'fr-FR')
  assert.equal(redirect.status, 307)
  assert.equal(
    redirect.headers.get('location'),
    'https://5km.studio/en/blog?q=zipic'
  )
  assert.match(redirect.headers.get('cache-control'), /no-store/)
  assert.equal((await request('/', 'en', 'zh')).status, 200)
  assert.equal((await request('/', 'zh-TW', 'en')).status, 307)
  assert.equal((await request('/', 'zh-Hant')).status, 200)
  assert.equal((await request('/en/projects', 'zh-CN', 'zh')).status, 200)
  assert.equal((await request('/rss', 'en')).status, 200)
  assert.equal((await request('/', 'zh', 'invalid')).status, 200)
  assert.equal((await request('/?' + chineseFallback + '=1', 'en')).status, 200)
  assert.equal(
    (await request('/?' + chineseFallback + '=1', 'zh', 'en')).status,
    307
  )
})

void test('article slugs with dots go through middleware without matching static assets', () => {
  for (const url of ['/blog/old.md', '/en/blog/version-1.2']) {
    assert.ok(unstable_doesMiddlewareMatch({ config, url }), url)
  }
  for (const url of ['/_next/static/app.js', '/favicon.ico', '/studio']) {
    assert.equal(unstable_doesMiddlewareMatch({ config, url }), false, url)
  }
})

const href = 'https://5km.studio/blog?q=zipic#comments'
const english = 'https://5km.studio/en/blog?q=zipic#comments'
function page(cookieJar = new CookieJar()): Window {
  return new JSDOM('', { url: href, cookieJar }).window
}

void test('manual choice survives closing a page and restores a missing backup', () => {
  const jar = new CookieJar()
  const first = page(jar)
  syncPreference(first, 'en')
  first.close()
  const cookie = jar.getCookiesSync('https://5km.studio/')[0]
  assert.equal(cookie.maxAge, 31536000)
  assert.equal(cookie.sameSite, 'lax')
  const next = page(jar)
  assert.equal(syncPreference(next).preference, 'en')
  assert.equal(next.localStorage.getItem(localeCookie), 'en')
  next.localStorage.setItem(localeCookie, 'zh')
  assert.equal(syncPreference(next).preference, 'en')
  assert.equal(next.localStorage.getItem(localeCookie), 'en')
  next.close()
})

void test('lost cookie is restored in both languages without losing the query or anchor', () => {
  const browser = page()
  for (const lang of ['en', 'zh'] as const) {
    syncPreference(browser, lang)
    browser.document.cookie = localeCookie + '=; Path=/; Max-Age=0'
    const state = syncPreference(browser)
    assert.equal(state.cookie, lang)
    const target =
      lang === 'en'
        ? languageTarget(href, 'zh', state, 'zh', 'restore')
        : languageTarget(english, 'en', state, 'en', 'redirect')
    assert.equal(target?.href, lang === 'en' ? english : href)
    assert.equal(
      languageTarget(english, 'en', state, 'en', 'restore'),
      undefined
    )
    assert.equal(
      languageTarget(english, 'en', syncPreference(browser), 'zh', 'restore'),
      undefined
    )
  }
  browser.close()
})

void test('system mode clears both stores, follows the browser and respects direct English links', () => {
  const browser = page()
  syncPreference(browser, 'en')
  syncPreference(browser, 'system')
  assert.equal(browser.localStorage.getItem(localeCookie), null)
  assert.equal(browser.document.cookie, '')
  const state = syncPreference(browser)
  assert.equal(state.preference, 'system')
  assert.equal(
    systemLocale({ languages: ['zh-Hant', 'en'], language: 'en' }),
    'zh'
  )
  assert.equal(systemLocale({ languages: [], language: 'fr' }), 'en')
  assert.equal(languageTarget(english, 'en', state, 'zh', 'restore'), undefined)
  assert.equal(languageTarget(english, 'en', state, 'zh', 'change')?.href, href)
  assert.equal(languageTarget(href, 'zh', state, 'en', 'change')?.href, english)
  browser.localStorage.setItem(localeCookie, 'invalid')
  browser.document.cookie = localeCookie + '=invalid'
  assert.equal(syncPreference(browser).preference, 'system')
  browser.close()
})

void test('blocked cookies allow Chinese on English browsers without a redirect loop', () => {
  const browser = page()
  Object.defineProperty(browser.document, 'cookie', {
    get: () => '',
    set: () => {},
  })
  const state = syncPreference(browser, 'zh')
  const target = languageTarget(english, 'en', state, 'en', 'change')
  assert.ok(target)
  assert.equal(target.searchParams.get(chineseFallback), '1')
  assert.equal(syncPreference(browser).preference, 'zh')
  assert.equal(
    languageTarget(target.href, 'zh', syncPreference(browser), 'en', 'restore'),
    undefined
  )
  assert.equal(
    languageTarget(
      target.href,
      'zh',
      syncPreference(browser, 'system'),
      'en',
      'change'
    )?.href,
    english
  )
  browser.close()
})

void test('storage access errors do not break manual switching', () => {
  const browser = page()
  const deny = () => {
    throw new Error('blocked')
  }
  Object.defineProperty(browser, 'localStorage', { get: deny })
  syncPreference(browser, 'en')
  assert.equal(syncPreference(browser).preference, 'en')
  Object.defineProperty(browser.document, 'cookie', { get: deny, set: deny })
  const state = syncPreference(browser, 'en')
  assert.equal(languageTarget(href, 'zh', state, 'zh', 'change')?.href, english)
  assert.equal(syncPreference(browser).preference, 'system')
  browser.close()
})
