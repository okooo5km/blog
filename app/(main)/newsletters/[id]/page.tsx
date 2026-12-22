import { Issue, metadataFor } from '~/app/(main)/newsletters/[id]/Issue'

export const dynamic = 'force-dynamic'

export function generateMetadata(props: { params: Promise<{ id: string }> }) {
  return metadataFor('zh', props.params)
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Issue locale="zh" params={props.params} />
}
