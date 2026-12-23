import Image from 'next/image'

import { ProductPrice } from '~/app/(main)/ProductPrice'
import { ExternalLinkIcon } from '~/assets'
import { Card } from '~/components/ui/Card'
import { urlForImage } from '~/sanity/lib/image'
import { type Project } from '~/sanity/schemas/project'

export function ProjectCard({ project }: { project: Project }) {
  const { _id, url, icon, name, description } = project

  return (
    <Card as="li" key={_id} className="os-card interactive-card min-w-0 p-6">
      <div className="flex min-h-16 w-full items-start justify-between gap-2 [container-type:inline-size]">
        <Image
          src={urlForImage(icon)?.size(128, 128).auto('format').url()}
          alt=""
          width={64}
          height={64}
          className="relative z-10 h-auto min-w-12 drop-shadow-sm"
          unoptimized
        />
        <ProductPrice productId={_id} />
      </div>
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
