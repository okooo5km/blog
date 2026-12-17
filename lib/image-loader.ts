/**
 * next/image 自定义 loader。
 *
 * Sanity 图片直接交给 Sanity CDN 做缩放和格式协商（免费），不经过 Cloudflare Images
 * 绑定：后者免费额度每月只有 5000 次 unique transformation，导入旧文章后很快耗尽，
 * 超额后 /_next/image 直接 403。站内静态资源直接返回原文件。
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

  // 站内静态图（头像、AMA 截图等）都很小且带 hash 长缓存，直接返回原文件，
  // 不再经过 Cloudflare Images（额度耗尽时 /_next/image 会 500）。
  return src
}
