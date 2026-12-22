import assert from 'node:assert/strict'

const base = new URL(process.argv[2] ?? 'http://localhost:8787')
const checks = [
  ['/', 200, '近期文章'],
  ['/en', 200, 'Recent posts'],
  ['/en/blog', 200, 'Next page'],
  ['/en/blog/5km-littlebox-illustrations', 200, 'data-postid'],
  ['/en/ama', 200, 'mailto:hi@5km.studio'],
  ['/en/projects', 200, 'Products'],
  ['/en/guestbook', 200, 'Guestbook'],
  ['/en/feed.xml', 200, '<language><![CDATA[en]]></language>'],
  ['/blog', 200, '下一页'],
  ['/blog/page/2', 200, '上一页'],
  ['/blog/page/1', 308],
  ['/blog/page/0', 404],
  ['/blog/page/999999', 404],
  ['/blog/5km-littlebox-illustrations', 200, 'data-postid'],
  ['/blog/cloudflare-migration-nonexistent-post', 404],
  ['/projects', 200],
  ['/guestbook', 200],
  ['/feed.xml', 200, '<rss'],
  ['/rss', 200, '<rss'],
  ['/sitemap.xml', 200, '<urlset'],
  ['/api/guestbook', 200],
  ['/api/guestbook/users', 401],
  ['/api/reactions', 400],
]

for (const [path, status, expectedText] of checks) {
  const start = performance.now()
  const response = await fetch(new URL(path, base), {
    redirect: 'manual',
    headers: { 'Accept-Language': 'zh-TW' },
  })
  const body = await response.text()
  if (status === 404 && response.status === 200) {
    // Next.js can stream a not-found page after committing a 200 header.
    assert.ok(/<meta name="robots" content="noindex"/.test(body), `${path}: missing noindex`)
    assert.ok(!body.includes('data-postid='), `${path}: unexpected article`)
  } else {
    assert.equal(response.status, status, `${path}: unexpected status`)
  }
  if (expectedText) assert.ok(body.includes(expectedText), `${path}: missing content`)
  console.log(`${response.status} ${path} ${Math.round(performance.now() - start)}ms`)
  if (path === '/') {
    // 图片不再走 /_next/image：Sanity 图由 Sanity CDN 缩放，站内静态图直出（见 lib/image-loader.ts）
    const sources = [...body.matchAll(/<img[^>]*?\ssrc="([^"]+)"/g)].map((m) => m[1].replaceAll('&amp;', '&'))
    const sanity = sources.find((s) => s.startsWith('https://cdn.sanity.io/images/'))
    // 刚部署时首页可能仍是旧版缓存 HTML（静态图走 /_next/image），两种都接受
    const local = sources.find((s) => s.startsWith('/_next/static/media/') || s.startsWith('/_next/image?'))
    assert.ok(sanity, 'Home page must contain Sanity CDN images')
    assert.ok(local, 'Home page must contain static images')
    for (const source of [sanity, local]) {
      const image = await fetch(new URL(source, base))
      assert.equal(image.status, 200, `${source}: image must load`)
      assert.match(image.headers.get('content-type') ?? '', /^image\//)
    }
    console.log('200 home images (Sanity CDN + static)')
  }
}

for (const [language, cookie, status] of [
  ['en-US', '', 307],
  ['zh-Hant', '', 200],
  ['ja-JP', 'site-language=zh', 200],
  ['zh-CN', 'site-language=en', 307],
]) {
  const url = new URL('/blog?q=zipic', base)
  const response = await fetch(url, {
    redirect: 'manual',
    headers: { 'Accept-Language': language, ...(cookie && { Cookie: cookie }) },
  })
  assert.equal(response.status, status, `Language choice: ${language} ${cookie}`)
  if (status === 307) {
    const target = new URL(response.headers.get('location'), base)
    assert.equal(target.pathname + target.search, '/en/blog?q=zipic')
    assert.match(response.headers.get('cache-control') ?? '', /no-store/)
  } else {
    assert.match(await response.text(), /<html lang="zh-CN"/)
  }
  console.log(`${status} /blog ${language} ${cookie}`)
}

const admin = await fetch(new URL('/admin', base), { redirect: 'manual' })
assert.ok([302, 303, 307, 308, 401, 404].includes(admin.status), 'Admin must reject anonymous access')
console.log(`${admin.status} /admin (anonymous access denied)`)

for (const [body, origin, expected] of [
  ['{}', base.origin, 400],
  ['{"pathname":"/"}', 'https://example.org', 403],
]) {
  const response = await fetch(new URL('/api/visit', base), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body,
  })
  assert.equal(response.status, expected, 'Invalid visit request must be rejected before writes')
  console.log(`${expected} /api/visit (invalid request rejected)`)
}

console.log('Deployment smoke checks passed. No comments, subscriptions, or emails were created.')
