import { PageHeading } from '~/app/(main)/PageHeading'
import { Projects } from '~/app/(main)/projects/Projects'
import { Container } from '~/components/ui/Container'
import { shareMetadata } from '~/lib/share-metadata'

const title = '产品'
const description = '我做的应用、工具和硬件。'
export async function generateMetadata() {
  return {
    title,
    description,
    ...(await shareMetadata(
      'projects',
      '/projects',
      '十里的产品',
      description
    )),
  }
}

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
