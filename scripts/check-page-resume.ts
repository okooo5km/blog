import assert from 'node:assert/strict'
import { test } from 'node:test'

import { JSDOM } from 'jsdom'

import { syncPreference } from '~/lib/language-preference'
import { onPageResume } from '~/lib/page-resume'
import { syncTheme } from '~/lib/theme-preference'

void test('foregrounding a suspended tab restores language and theme even without storage events', () => {
  const { window } = new JSDOM('', {
    url: 'https://5km.studio/',
    pretendToBeVisual: true,
  })
  let hidden = true
  Object.defineProperty(window.document, 'hidden', { get: () => hidden })
  const frames = new Map<number, FrameRequestCallback>()
  let id = 0
  window.requestAnimationFrame = (callback: FrameRequestCallback) => {
    frames.set(++id, callback)
    return id
  }
  window.cancelAnimationFrame = (key: number) => frames.delete(key)
  const paint = () => {
    for (const callback of frames.values()) callback(0)
    frames.clear()
  }
  const visible = () =>
    window.document.dispatchEvent(new window.Event('visibilitychange'))
  const show = (persisted: boolean) =>
    window.dispatchEvent(
      new window.PageTransitionEvent('pageshow', { persisted })
    )
  const results: string[] = []
  const stop = onPageResume(window, () => {
    results.push(syncPreference(window).preference + '/' + syncTheme(window))
  })
  visible()
  paint()
  assert.deepEqual(results, [])
  window.localStorage.setItem('site-language', 'en')
  window.document.cookie = 'site-theme=dark; Path=/'
  hidden = false
  visible()
  paint()
  assert.deepEqual(results, ['en/dark'])
  assert.match(window.document.cookie, /site-language=en/)
  assert.equal(window.localStorage.getItem('theme'), 'dark')

  syncPreference(window, 'zh')
  syncTheme(window, 'light')
  show(true)
  visible()
  paint()
  assert.deepEqual(results, ['en/dark', 'zh/light'])
  show(false)
  paint()
  assert.equal(results.length, 2)

  syncPreference(window, 'system')
  syncTheme(window, 'system')
  show(true)
  paint()
  assert.equal(results[2], 'system/system')
  visible()
  stop()
  visible()
  show(true)
  assert.equal(frames.size, 0)
  window.close()
})
