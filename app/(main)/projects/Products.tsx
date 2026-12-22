import { PageHeading } from '~/app/(main)/PageHeading'
import { Projects } from '~/app/(main)/projects/Projects'
import { Container } from '~/components/ui/Container'
import { type Locale } from '~/lib/locale'
import { shareMetadata } from '~/lib/share-metadata'

function copy(locale: Locale) {
  return locale === 'en'
    ? { title: 'Products', description: 'Apps, tools, and hardware I’ve made.' }
    : { title: '产品', description: '我做的应用、工具和硬件。' }
}
export async function metadataFor(locale: Locale) {
  const { title, description } = copy(locale)
  return {
    title,
    description,
    ...(await shareMetadata(
      'projects',
      '/projects',
      locale === 'en' ? 'Shili’s projects' : '十里的产品',
      description,
      undefined,
      locale
    )),
  }
}
export function Products({ locale }: { locale: Locale }) {
  const { title, description } = copy(locale)

  return (
    <Container className="mt-10 sm:mt-16">
      <PageHeading title={title} description={description} icon="projects" />
      <div className="mt-9 sm:mt-10">
        <Projects locale={locale} />
      </div>
    </Container>
  )
}
