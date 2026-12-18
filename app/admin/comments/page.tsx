import {
  Grid,
  Metric,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
} from '@tremor/react'
import { desc, sql } from 'drizzle-orm'
import Link from 'next/link'
import React from 'react'

import { db } from '~/db'
import { comments } from '~/db/schema'
import { url } from '~/lib'
import { truncate } from '~/lib/string'
import { client } from '~/sanity/lib/client'

export default async function AdminCommentsPage() {
  const [commentsCount] = await db.all<{
    today_count: number
    this_week_count: number
    this_month_count: number
  }>(
    sql`SELECT 
  (SELECT COUNT(*) FROM comments WHERE created_at >= unixepoch('now', 'start of day') * 1000) AS today_count,
  (SELECT COUNT(*) FROM comments WHERE created_at >= unixepoch('now', 'start of day', '-6 days', 'weekday 1') * 1000) AS this_week_count,
  (SELECT COUNT(*) FROM comments WHERE created_at >= unixepoch('now', 'start of month') * 1000) AS this_month_count`
  )

  const latestComments = await db
    .select()
    .from(comments)
    .orderBy(desc(comments.createdAt))
    .limit(15)
  // get unique post IDs from comments
  const postIds = [...new Set(latestComments.map((comment) => comment.postId))]
  const posts = await client.fetch<
    { _id: string; title: string; slug: string }[]
  >(
    `*[_type == "post" && (_id in [${postIds
      .map((v) => `"${v}"`)
      .join(',')}])]{ _id, title, "slug":slug.current }`
  )
  // define a map with key of post IDs to posts
  const postMap = new Map(posts.map((post) => [post._id, post]))

  return (
    <>
      <h1>评论</h1>

      <Grid
        numItemsSm={3}
        className="os-card mt-5 divide-y divide-[var(--line)] sm:divide-x sm:divide-y-0"
      >
        <div className="flex items-center justify-between gap-2 px-5 py-3 sm:block sm:py-5">
          <Text>今日评论数</Text>

          {commentsCount && 'today_count' in commentsCount && (
            <Metric className="admin-count tabular-nums sm:mt-2">
              {commentsCount.today_count}
            </Metric>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 px-5 py-3 sm:block sm:py-5">
          <Text>本周评论数</Text>
          {commentsCount && 'this_week_count' in commentsCount && (
            <Metric className="admin-count tabular-nums sm:mt-2">
              {commentsCount.this_week_count}
            </Metric>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 px-5 py-3 sm:block sm:py-5">
          <Text>本月评论数</Text>
          {commentsCount && 'this_month_count' in commentsCount && (
            <Metric className="admin-count tabular-nums sm:mt-2">
              {commentsCount.this_month_count}
            </Metric>
          )}
        </div>
      </Grid>

      <div className="os-card mt-5 overflow-hidden p-0">
        <Table>
          <TableHead className="os-bar">
            <TableRow>
              <TableHeaderCell>文章</TableHeaderCell>
              <TableHeaderCell>评论内容</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {latestComments.map((comment) => (
              <TableRow key={comment.id}>
                <TableCell>
                  <Link
                    href={
                      url(`/blog/${postMap.get(comment.postId)?.slug ?? ''}`)
                        .href
                    }
                  >
                    {postMap.get(comment.postId)?.title}
                  </Link>
                </TableCell>
                <TableCell>
                  <Text>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {truncate((comment.body as any).text as string)}
                  </Text>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
