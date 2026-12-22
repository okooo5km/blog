import { PageHeading } from '~/app/(main)/PageHeading'
import { Container } from '~/components/ui/Container'
import { alternates } from '~/lib/locale'

const title = '一对一咨询'
const description = '聊聊开发、设计和独立创作。'

export const metadata = {
  alternates: alternates('/ama', 'zh'),
  title,
  description,
  openGraph: { url: '/ama', locale: 'zh_CN', title, description },
  twitter: { title, description, card: 'summary_large_image' },
}

export default function AskMeAnythingPage() {
  return (
    <Container className="mt-8 sm:mt-12">
      <div className="mx-auto max-w-3xl">
        <PageHeading title={title} description={description} icon="guestbook" />
        <article className="os-card prose mt-5 max-w-none p-5 dark:prose-invert sm:p-8">
          <h2>想聊什么？</h2>
          <p>
            如果你在做一款 macOS
            应用、打磨产品交互，或是想聊聊独立开发的日常，欢迎写信给我。
          </p>
          <p>
            发邮件到 <a href="mailto:hi@5km.studio">hi@5km.studio</a>
            ，简单介绍一下你在做什么、遇到了什么问题，以及你方便的时间和时区。
          </p>
        </article>
      </div>
    </Container>
  )
}
