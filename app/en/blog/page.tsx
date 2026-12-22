import { BlogArchive, getBlogMetadata } from '~/app/(main)/blog/BlogArchive'
export function generateMetadata() {
  return getBlogMetadata(undefined, undefined, 'en')
}
export default function Page() {
  return <BlogArchive locale="en" />
}
export const revalidate = 60
