import { metadataFor, Products } from '~/app/(main)/projects/Products'

export const revalidate = 3600

export function generateMetadata() {
  return metadataFor('en')
}

export default function Page() {
  return <Products locale="en" />
}
