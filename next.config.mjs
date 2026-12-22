import path from 'node:path'

import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

if (process.env.NODE_ENV === 'development') {
  await initOpenNextCloudflareForDev()
}

/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation.
 * This is especially useful for Docker builds.
 */
if (!process.env.SKIP_ENV_VALIDATION) await import('./env.mjs')

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.resolve(import.meta.dirname),
  // Keep both locales in one SSG batch so separate workerd processes don't
  // contend for the same local D1 database while reading public counters.
  experimental: { staticGenerationMinPagesPerWorker: 100 },
  images: {
    // Sanity 图片走 Sanity CDN 缩放，避开 Cloudflare Images 免费额度（见 lib/image-loader.ts）
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
    // 2× 屏上的高光和列表封面分别需要 480px 和 960px，避免解码过大的图片。
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 480],
    deviceSizes: [640, 750, 828, 960, 1080, 1200, 1920, 2048, 3840],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: `/images/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/**`,
      },
    ],
  },

  redirects() {
    return [
      // Redirect before loading boundaries stream a 200 response.
      {
        source: '/en/blog/page/1',
        destination: '/en/blog',
        permanent: true,
      },
      { source: '/blog/page/1', destination: '/blog', permanent: true },
      // Old Hugo blog (blog.5km.studio) posts whose slug differs on this site.
      // blog.5km.studio/:y/:m/:d/:slug/ is redirected to /blog/:slug at the Cloudflare edge.
      // Next matches these case-insensitively, so case-only renames (timeGO → timego) live at the edge.
      ...Object.entries({
        'chatgpt-poem-painting-writing': 'chatgpt-ai-poem-painting-writing',
        'macOS-dev-Embedding-a-command-line-tool-in-a-sandboxed-app':
          'embedding-a-command-line-tool-in-a-sandboxed-app',
        'macos-dev-menubar-app-swiftui': 'swiftui-menubaretra',
        'wechat-making-stickers-with-chatGPT': 'ai-buff-wechat-making-sticker',
        'timego-privacy-policy': 'privacy-policy-for-timego-clock',
      }).map(([from, to]) => ({
        source: `/blog/${from}`,
        destination: `/blog/${to}`,
        permanent: true,
      })),
      {
        source: '/twitter',
        destination: 'https://x.com/okooo5km',
        permanent: true,
      },
      {
        source: '/threads',
        destination: 'https://www.threads.com/@okooo5km',
        permanent: false,
      },
      {
        source: '/youtube',
        destination: 'https://www.youtube.com/@okooo5km',
        permanent: false,
      },
      {
        source: '/github',
        destination: 'https://github.com/okooo5km',
        permanent: false,
      },
      {
        source: '/douyin',
        destination:
          'https://www.douyin.com/user/MS4wLjABAAAAwaTY6ddcyL-9Lfw3JpzKKqsS5QgTwMbG5BoQ4guUBa8',
        permanent: false,
      },
      {
        source: '/tg',
        destination: 'https://t.me/okooo5km',
        permanent: true,
      },
      {
        source: '/xiaohongshu',
        destination:
          'https://www.xiaohongshu.com/user/profile/5986f9e75e87e72fd0ad56ce',
        permanent: false,
      },
    ]
  },

  rewrites() {
    return [
      {
        source: '/en/feed',
        destination: '/en/feed.xml',
      },
      { source: '/en/rss', destination: '/en/feed.xml' },
      { source: '/en/rss.xml', destination: '/en/feed.xml' },
      {
        source: '/feed',
        destination: '/feed.xml',
      },
      {
        source: '/rss',
        destination: '/feed.xml',
      },
      {
        source: '/rss.xml',
        destination: '/feed.xml',
      },
    ]
  },
}

export default nextConfig
