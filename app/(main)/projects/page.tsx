import { type Metadata } from 'next'

import { PageHeading } from '~/app/(main)/PageHeading'
import { Projects } from '~/app/(main)/projects/Projects'
import { Container } from '~/components/ui/Container'

const title = '产品'
const description = '我做的应用、工具和硬件。'
export const metadata = {
  alternates: { canonical: '/projects' },
  title,
  description,
  openGraph: {
    url: '/projects',
    title,
    description,
  },
  twitter: {
    title,
    description,
    card: 'summary_large_image',
  },
} satisfies Metadata

export default function ProjectsPage() {
  return (
    <Container className="mt-10 sm:mt-16">
      <PageHeading title={title} description={description} icon="projects" />
      <div className="mt-9 sm:mt-10">
        <Projects />
      </div>
    </Container>
  )
}

export const revalidate = 3600
