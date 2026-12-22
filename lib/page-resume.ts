// Restoring from the back/forward cache and foregrounding a mobile tab can
// deliver different events. Coalesce them before re-reading preferences.
export function onPageResume(browser: Window, sync: () => void) {
  const { document } = browser
  let frame: number | undefined
  const schedule = () => {
    if (document.hidden || frame !== undefined) return
    frame = browser.requestAnimationFrame(() => {
      frame = undefined
      if (!document.hidden) sync()
    })
  }
  const onShow = (event: PageTransitionEvent) => {
    if (event.persisted) schedule()
  }
  document.addEventListener('visibilitychange', schedule)
  browser.addEventListener('pageshow', onShow)
  return () => {
    if (frame !== undefined) browser.cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange', schedule)
    browser.removeEventListener('pageshow', onShow)
  }
}
