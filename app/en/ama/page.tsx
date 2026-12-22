import { PageHeading } from '~/app/(main)/PageHeading'
import { Container } from '~/components/ui/Container'
import { alternates } from '~/lib/locale'

const title = 'One-on-one consultation'
const description =
  'Let’s talk about development, design, and independent work.'

export const metadata = {
  alternates: alternates('/ama', 'en'),
  title,
  description,
  openGraph: { url: '/en/ama', locale: 'en_US', title, description },
  twitter: { title, description, card: 'summary_large_image' },
}

export default function AskMeAnythingPage() {
  return (
    <Container className="mt-8 sm:mt-12">
      <div className="mx-auto max-w-3xl">
        <PageHeading title={title} description={description} icon="guestbook" />
        <article className="os-card prose mt-5 max-w-none p-5 dark:prose-invert sm:p-8">
          <h2>What’s on your mind?</h2>
          <p>
            Maybe you’re building a macOS app, fine-tuning an interaction, or
            wondering what it’s like to work as an indie developer. I’d love to
            hear from you.
          </p>
          <p>
            Email <a href="mailto:hi@5km.studio">hi@5km.studio</a> with a little
            about your project, the question you’d like to discuss, and a few
            times that work for you. Please include your time zone.
          </p>
        </article>
      </div>
    </Container>
  )
}
