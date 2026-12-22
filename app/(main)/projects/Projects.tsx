import { ProjectCard } from '~/app/(main)/projects/ProjectCard'
import type { Locale } from '~/lib/locale'
import { getSettings } from '~/sanity/queries'

export async function Projects({ locale }: { locale: Locale }) {
  const projects = (await getSettings(locale))?.projects || []

  return projects.length ? (
    <ul
      role="list"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {projects.map((project) => (
        <ProjectCard project={project} key={project._id} />
      ))}
    </ul>
  ) : (
    <strong className="os-card block p-6 text-center font-medium">
      {locale === 'en' ? 'No products yet' : '暂无产品'}
    </strong>
  )
}
