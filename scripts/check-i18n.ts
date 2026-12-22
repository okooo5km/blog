import assert from 'node:assert/strict'
import { test } from 'node:test'

import { type NextFetchEvent, NextRequest } from 'next/server'

import {
  alternates,
  detectLocale,
  localeCookie,
  localPath,
  unprefixed,
} from '~/lib/locale'
import middleware from '~/middleware'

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
  }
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
})
