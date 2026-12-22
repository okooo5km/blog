import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@tremor/react'
import { desc, sql } from 'drizzle-orm'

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
    .orderBy(desc(newsletters.sentAt))

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h1>
          Total newsletters{' '}
          {typeof count === 'object' && 'total' in count && (
            <span>{count.total}</span>
          )}
        </h1>
        <Button href="newsletters/new">New</Button>
      </div>

      <div className="os-card mt-5 overflow-hidden p-0">
        <Table>
          <TableHead className="os-bar">
            <TableRow>
              <TableHeaderCell>Subject</TableHeaderCell>
              <TableHeaderCell>Time</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {nl.map((newsletter) => (
              <TableRow key={newsletter.id}>
                <TableCell>
                  {newsletter.subject}
                  {newsletter.subjectEn && (
                    <div lang="en">{newsletter.subjectEn}</div>
                  )}
                </TableCell>
                <TableCell>
                  {parseDateTime({ date: newsletter.sentAt })?.format(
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
