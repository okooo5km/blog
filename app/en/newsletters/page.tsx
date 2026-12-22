import { Archive, archiveMetadata } from '~/app/(main)/newsletters/Archive'

export const dynamic = 'force-dynamic'
export const metadata = archiveMetadata('en')

export default function Page() {
  return <Archive locale="en" />
}
