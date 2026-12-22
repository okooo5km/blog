import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@tremor/react'
import { desc, lte, sql } from 'drizzle-orm'
import React from 'react'

import { db } from '~/db'
import { subscribers } from '~/db/schema'
import { parseDateTime } from '~/lib/date'

export default async function AdminSubscribersPage() {
  const [count] = await db.all<{ total: number }>(
    sql`SELECT 
  (SELECT COUNT(*) FROM subscribers WHERE subscribed_at IS NOT NULL) as total`
  )
  const subs = await db
    .select()
    .from(subscribers)
    .where(lte(subscribers.subscribedAt, new Date()))
    .limit(30)
    .orderBy(desc(subscribers.subscribedAt))

  return (
    <>
      <h1>
        总订阅{' '}
        {typeof count === 'object' && 'total' in count && (
          <span>{count.total}</span>
        )}
      </h1>

      <div className="os-card mt-5 overflow-hidden p-0">
        <Table>
          <TableHead className="os-bar">
            <TableRow>
              <TableHeaderCell>Email</TableHeaderCell>
              <TableHeaderCell>邮件语言</TableHeaderCell>
              <TableHeaderCell>订阅时间</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {subs.map((sub) => (
              <TableRow key={sub.id}>
                <TableCell>{sub.email}</TableCell>
                <TableCell>
                  {sub.locale === 'en' ? 'English' : '简体中文'}
                </TableCell>
                <TableCell>
                  {parseDateTime({ date: sub.subscribedAt })?.format(
                    'YYYY-MM-DD HH:mm'
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
