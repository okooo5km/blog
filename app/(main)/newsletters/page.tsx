import { Archive, archiveMetadata } from '~/app/(main)/newsletters/Archive'

export const dynamic = 'force-dynamic'
export const metadata = archiveMetadata('zh')

export default function Page() {
  return <Archive locale="zh" />
}
