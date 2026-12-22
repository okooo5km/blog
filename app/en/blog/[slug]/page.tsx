import { Article, metadataFor } from '~/app/(main)/blog/[slug]/Article'

export const revalidate = 60
export function generateStaticParams() {
  return []
}

export function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  return metadataFor('en', props.params)
}

export default function Page(props: { params: Promise<{ slug: string }> }) {
  return <Article locale="en" params={props.params} />
}
