import { Grid, Metric, Text } from '@tremor/react'
import { sql } from 'drizzle-orm'
import React from 'react'

import { db } from '~/db'
import { activeSubscribers } from '~/db/queries/newsletter'

export default async function AdminPage() {
  const [count] = await db.all<{
    comments: number
    subscribers: number
    guestbook: number
  }>(
    sql`SELECT 
  (SELECT COUNT(*) FROM comments) as comments,
  (SELECT COUNT(*) FROM (${activeSubscribers})) as subscribers,
  (SELECT COUNT(*) FROM guestbook) as guestbook`
  )

  return (
    <>
      <h1>后台仪表盘</h1>

      <Grid
        numItemsSm={3}
        className="os-card mt-5 divide-y divide-[var(--line)] sm:divide-x sm:divide-y-0"
      >
        <div className="flex items-center justify-between gap-2 px-5 py-3 sm:block sm:py-5">
          <Text>总评论</Text>

          {count && 'comments' in count && (
            <Metric className="admin-count tabular-nums sm:mt-2">
              {count.comments}
            </Metric>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 px-5 py-3 sm:block sm:py-5">
          <Text>总订阅</Text>
          {count && 'subscribers' in count && (
            <Metric className="admin-count tabular-nums sm:mt-2">
              {count.subscribers}
            </Metric>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 px-5 py-3 sm:block sm:py-5">
          <Text>总留言</Text>
          {count && 'guestbook' in count && (
            <Metric className="admin-count tabular-nums sm:mt-2">
              {count.guestbook}
            </Metric>
          )}
        </div>
      </Grid>
    </>
  )
}
