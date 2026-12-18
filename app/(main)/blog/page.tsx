import { BlogArchive, getBlogMetadata } from './BlogArchive'

export function generateMetadata() {
  return getBlogMetadata()
}

export default function BlogPage() {
  return <BlogArchive />
}

export const revalidate = 60
