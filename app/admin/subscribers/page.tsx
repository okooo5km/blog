import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@tremor/react'
import { sql } from 'drizzle-orm'
import React from 'react'

import { db } from '~/db'
import { activeSubscribers } from '~/db/queries/newsletter'
import { parseDateTime } from '~/lib/date'

export default async function AdminSubscribersPage() {
  const [count] = await db.all<{ total: number }>(
    sql`SELECT 
  (SELECT COUNT(*) FROM (${activeSubscribers})) as total`
  )
  const subs = await db.all<{
    id: number
    email: string
    locale: string
    subscribedAt: number
  }>(
    sql`SELECT id,email,locale,subscribed_at AS subscribedAt FROM (${activeSubscribers}) ORDER BY subscribed_at DESC LIMIT 30`
  )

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
