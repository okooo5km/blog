import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache'
import { withRegionalCache } from '@opennextjs/cloudflare/overrides/incremental-cache/regional-cache'
import doQueue from '@opennextjs/cloudflare/overrides/queue/do-queue'

export default defineCloudflareConfig({
  // Workers Cache API 作为 R2 前的本地(colo)缓存层，命中时省掉 R2 往返。
  // 站点只用基于时间的 ISR(无 revalidateTag/Path)，因此不需要 tag cache / cachePurge。
  incrementalCache: withRegionalCache(r2IncrementalCache, {
    mode: 'long-lived',
  }),
  queue: doQueue,
  // ISR/SSG 命中时直接返回缓存，绕过 NextServer 渲染路径。
  enableCacheInterception: true,
})
