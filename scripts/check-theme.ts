import assert from 'node:assert/strict'
import { test } from 'node:test'

import { CookieJar, JSDOM } from 'jsdom'
import { ThemeProvider } from 'next-themes'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import {
  syncTheme,
  themeFallbackScript,
  themeScript,
} from '~/lib/theme-preference'

const url = 'https://5km.studio/'
const provider = renderToStaticMarkup(
  createElement(ThemeProvider, { attribute: 'class' })
)

function page(jar = new CookieJar(), dark = false) {
  const { window } = new JSDOM('', {
    url,
    cookieJar: jar,
    runScripts: 'outside-only',
  })
  window.matchMedia = () => ({ matches: dark })
  function firstPaint() {
    window.eval(themeScript)
    const script = new JSDOM(provider).window.document.querySelector('script')
    assert.ok(script)
    window.eval(script.textContent)
    window.eval(themeFallbackScript)
    const root = window.document.documentElement
    assert.equal(root.className, root.style.colorScheme)
    return root.className
  }
  return { browser: window as Window, firstPaint }
}

void test('an existing local theme is backed up and restored before rendering a new tab', () => {
  const jar = new CookieJar()
  const original = page(jar)
  original.browser.localStorage.setItem('theme', 'dark')
  original.browser.document.cookie = 'site-language=en; Path=/'
  assert.equal(original.firstPaint(), 'dark')
  const backup = jar
    .getCookiesSync(url)
    .find((c: { key: string }) => c.key === 'site-theme')
  assert.equal(backup.maxAge, 31536000)
  assert.equal(backup.sameSite, 'lax')
  original.browser.close()
  const reopened = page(jar)
  assert.equal(reopened.firstPaint(), 'dark')
  assert.equal(reopened.browser.localStorage.getItem('theme'), 'dark')
  assert.match(reopened.browser.document.cookie, /site-language=en/)
  reopened.browser.close()
})

void test('an explicit system choice clears a stale manual backup and follows the OS', () => {
  for (const dark of [true, false]) {
    const { browser, firstPaint } = page(undefined, dark)
    syncTheme(browser, dark ? 'light' : 'dark')
    syncTheme(browser, 'system')
    assert.equal(browser.document.cookie, '')
    assert.equal(firstPaint(), dark ? 'dark' : 'light')
    browser.close()
  }
})

void test('invalid or conflicting storage cannot override a valid preference', () => {
  const { browser, firstPaint } = page()
  browser.localStorage.setItem('theme', 'bad class')
  browser.document.cookie = 'site-theme=dark; Path=/'
  assert.equal(firstPaint(), 'dark')
  browser.localStorage.setItem('theme', 'light')
  assert.equal(syncTheme(browser), 'light')
  assert.equal(browser.document.cookie, 'site-theme=light')
  browser.close()
})

const deny = () => {
  throw new Error('storage disabled')
}
void test('cookies alone can restore a light theme on a dark system', () => {
  const { browser, firstPaint } = page(undefined, true)
  Object.defineProperty(browser, 'localStorage', { get: deny })
  syncTheme(browser, 'light')
  assert.equal(firstPaint(), 'light')
  assert.equal(browser.document.documentElement.dataset.themeFallback, 'light')
  browser.close()
})

void test('missing cookies and fully blocked storage leave the switch usable', () => {
  const { browser, firstPaint } = page(undefined, true)
  Object.defineProperty(browser.document, 'cookie', { get: deny, set: deny })
  syncTheme(browser, 'light')
  assert.equal(firstPaint(), 'light')
  browser.close()
  const blocked = page(undefined, true)
  Object.defineProperty(blocked.browser.document, 'cookie', {
    get: deny,
    set: deny,
  })
  Object.defineProperty(blocked.browser, 'localStorage', { get: deny })
  assert.equal(blocked.firstPaint(), 'dark')
  assert.equal(syncTheme(blocked.browser, 'light'), 'light')
  blocked.browser.close()
})

void test('a full local store still restores the cookie on first paint', () => {
  const { browser, firstPaint } = page()
  Object.defineProperty(browser, 'localStorage', {
    value: { getItem: () => null, setItem: deny, removeItem: () => {} },
  })
  browser.document.cookie = 'site-theme=dark; Path=/'
  assert.equal(firstPaint(), 'dark')
  browser.close()
})
