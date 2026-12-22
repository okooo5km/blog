import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@tremor/react'
import { desc, sql } from 'drizzle-orm'
import Link from 'next/link'

import { Button } from '~/components/ui/Button'
import { db } from '~/db'
import { newsletters } from '~/db/schema'
import { parseDateTime } from '~/lib/date'

export default async function AdminNewslettersPage() {
  const [count] = await db.all<{ total: number }>(
    sql`SELECT 
  (SELECT COUNT(*) FROM newsletters) as total`
  )
  const nl = await db
    .select()
    .from(newsletters)
    .limit(100)
    .orderBy(desc(newsletters.id))

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h1>
          邮件记录{' '}
          {typeof count === 'object' && 'total' in count && (
            <span>{count.total}</span>
          )}
        </h1>
        <Button href="/admin/newsletters/new">新建邮件</Button>
      </div>

      <div className="os-card mt-5 overflow-hidden p-0">
        <Table>
          <TableHead className="os-bar">
            <TableRow>
              <TableHeaderCell>标题</TableHeaderCell>
              <TableHeaderCell>发送时间</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {nl.map((newsletter) => (
              <TableRow key={newsletter.id}>
                <TableCell>
                  {newsletter.sentAt ? (
                    <Link href={`/newsletters/${newsletter.id}`}>
                      {newsletter.subject}
                    </Link>
                  ) : (
                    newsletter.subject
                  )}
                  {newsletter.subjectEn && (
                    <div lang="en">{newsletter.subjectEn}</div>
                  )}
                </TableCell>
                <TableCell>
                  {!newsletter.sentAt
                    ? '未完成，请核对 Resend'
                    : parseDateTime({ date: newsletter.sentAt })?.format(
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
