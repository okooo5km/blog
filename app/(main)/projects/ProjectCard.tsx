import Image from 'next/image'

import { BatonPrice } from '~/app/(main)/BatonPrice'
import { ExternalLinkIcon } from '~/assets'
import { Card } from '~/components/ui/Card'
import { urlForImage } from '~/sanity/lib/image'
import { type Project } from '~/sanity/schemas/project'

export function ProjectCard({ project }: { project: Project }) {
  const { _id, url, icon, name, description } = project

  return (
    <Card as="li" key={_id} className="os-card interactive-card min-w-0 p-6">
      <div className="relative z-10 flex h-16 w-16 items-center justify-center">
        <Image
          src={urlForImage(icon)?.size(128, 128).auto('format').url()}
          alt=""
          width={64}
          height={64}
          className="drop-shadow-sm"
          unoptimized
        />
      </div>
      {_id === 'product-baton' && <BatonPrice />}
      <h2 className="mt-4 text-lg font-semibold text-[var(--ink)]">
        <Card.Link href={url} target="_blank">
          {name}
        </Card.Link>
      </h2>
      <Card.Description className="mb-5 break-words">
        {description}
      </Card.Description>
      <p className="pointer-events-none relative z-40 mt-auto flex w-full items-center text-xs font-medium text-[var(--muted)] transition group-hover:text-[var(--link)]">
        <span className="mr-2 truncate">{new URL(url).host}</span>
        <ExternalLinkIcon className="h-4 w-4 flex-none" />
      </p>
    </Card>
  )
}
