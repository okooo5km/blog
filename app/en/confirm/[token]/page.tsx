import {
  Confirmation,
  metadataFor,
} from '~/app/(main)/confirm/[token]/Confirmation'

export const dynamic = 'force-dynamic'

export function generateMetadata(props: {
  params: Promise<{ token: string }>
}) {
  return metadataFor('en', props.params)
}

export default function Page(props: { params: Promise<{ token: string }> }) {
  return <Confirmation locale="en" params={props.params} />
}
