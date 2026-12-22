import { desc, lte } from 'drizzle-orm'
import Link from 'next/link'

import { Container } from '~/components/ui/Container'
import { db } from '~/db'
import { newsletters } from '~/db/schema'
import { formatPostDate } from '~/lib/date'
import { alternates, type Locale, localPath } from '~/lib/locale'

export function archiveMetadata(locale: Locale) {
  return {
    title: locale === 'en' ? 'Newsletter archive' : '往期邮件',
    alternates: alternates('/newsletters', locale),
  }
}

export async function Archive({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const issues = await db
    .select({
      id: newsletters.id,
      subject: newsletters.subject,
      subjectEn: newsletters.subjectEn,
      sentAt: newsletters.sentAt,
    })
    .from(newsletters)
    .where(lte(newsletters.sentAt, new Date()))
    .orderBy(desc(newsletters.sentAt))
  return (
    <Container className="mt-10 sm:mt-16">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-semibold">
          {archiveMetadata(locale).title}
        </h1>
        {!issues.length ? (
          <p className="mt-5 text-[var(--muted)]">
            {en ? 'No issues yet.' : '还没有往期邮件。'}
          </p>
        ) : (
          <ul className="os-card mt-6 divide-y divide-[var(--line)]">
            {issues.map((issue) => (
              <li key={issue.id}>
                <Link
                  href={localPath('/newsletters/' + issue.id, locale)}
                  className="block space-y-1 px-5 py-4 hover:text-[var(--link)]"
                >
                  <time
                    className="block text-sm text-[var(--muted)]"
                    dateTime={issue.sentAt.toISOString()}
                  >
                    {formatPostDate(issue.sentAt.toISOString(), en)}
                  </time>
                  <span lang={en && issue.subjectEn ? 'en' : 'zh-CN'}>
                    {en && issue.subjectEn ? issue.subjectEn : issue.subject}
                  </span>
                  {en && !issue.subjectEn && (
                    <span
                      lang="zh-CN"
                      className="ml-2 text-xs text-[var(--muted)]"
                    >
                      中文
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Container>
  )
}
