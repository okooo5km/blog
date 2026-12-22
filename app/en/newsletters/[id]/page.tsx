import { Issue, metadataFor } from '~/app/(main)/newsletters/[id]/Issue'

export const dynamic = 'force-dynamic'

export function generateMetadata(props: { params: Promise<{ id: string }> }) {
  return metadataFor('en', props.params)
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Issue locale="en" params={props.params} />
}
