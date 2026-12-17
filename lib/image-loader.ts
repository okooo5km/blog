/**
 * next/image 自定义 loader。
 *
 * Sanity 图片直接交给 Sanity CDN 做缩放和格式协商（免费），不经过 Cloudflare Images
 * 绑定：后者免费额度每月只有 5000 次 unique transformation，导入旧文章后很快耗尽，
 * 超额后 /_next/image 直接 403。其余图片（站内静态资源）仍走默认的 /_next/image。
 *
 * @author okooo5km(十里)
 */

type ImageLoaderParams = {
  src: string
  width: number
  quality?: number
}

export default function imageLoader({
  src,
  width,
  quality,
}: ImageLoaderParams): string {
  if (src.startsWith('https://cdn.sanity.io/images/')) {
    const url = new URL(src)
    url.searchParams.set('w', String(width))
    url.searchParams.set('q', String(quality ?? 75))
    url.searchParams.set('fit', 'max')
    url.searchParams.set('auto', 'format')
    return url.toString()
  }

  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality ?? 75}`
}
